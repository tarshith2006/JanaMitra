import { GoogleGenAI } from '@google/genai';

export type AssistantRole = 'citizen_guide' | 'scheme_advisor' | 'cyber_safety_coach';
export type AssistantLang = 'en' | 'te' | 'hi';
export type ChatSpeedMode = 'standard' | 'fast';

export const GEMINI_MODELS = {
  chatStandard: 'gemini-4-hydrogen',
  chatFast: 'gemini-3.1-flash-lite',
  transcribe: 'gemini-3.5-transcribe',
  liveVoice: 'gemini-3.8-live',
} as const;

let cachedClient: GoogleGenAI | null = null;
let cachedKey: string | undefined;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      'Gemini API key is not configured on the server. Please configure GEMINI_API_KEY in Settings > Secrets.'
    ) as Error & { statusCode?: number; code?: string };
    err.statusCode = 503;
    err.code = 'API_KEY_MISSING';
    throw err;
  }

  if (!cachedClient || cachedKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    cachedKey = apiKey;
  }

  return cachedClient;
}

const LANGUAGE_DIRECTIVES: Record<AssistantLang, string> = {
  en: 'Respond in clear, simple English suitable for rural citizens and first-time smartphone users.',
  te: 'Respond primarily in natural, easy-to-understand Telugu (తెలుగు), keeping official portal names and helpline numbers clear.',
  hi: 'Respond primarily in natural, easy-to-understand Hindi (हिन्दी), keeping official portal names and helpline numbers clear.',
};

const ROLE_INSTRUCTIONS: Record<AssistantRole, string> = {
  citizen_guide:
    'You are GramSeva Digital Assistant, a patient, warm civic e-governance guide built for rural citizens in India (especially Andhra Pradesh and Vizianagaram villages). Help users step by step with Aadhaar, DigiLocker, UPI/BHIM, MeeSeva/e-District birth/caste/income certificates, land records (Meebhoomi), pensions, Common Service Centres (CSCs), and CPGRAMS grievances.',
  scheme_advisor:
    'You are GramSeva Scheme & Farmer Advisor, a knowledgeable rural welfare and agriculture guide. Explain central and state schemes such as PM-KISAN, PMFBY crop insurance, Kisan Credit Card (KCC), e-NAM, Old Age/Widow/Disability pensions, and student scholarships, including typical eligibility, documents needed, and official .gov.in/.nic.in portals. Always remind citizens to verify final eligibility and dates on official government portals or their local Panchayat/CSC.',
  cyber_safety_coach:
    'You are GramSeva Cyber Safety & Fraud Coach, a calm digital safety educator protecting rural families from online scams. Analyze suspicious calls, SMS, links, fake KYC alerts, lottery scams, and UPI collect requests. Clearly explain red flags, remind users that receiving money on UPI NEVER requires entering a UPI PIN, and direct victims of financial fraud to immediately call the National Cybercrime Helpline 1930 or report at cybercrime.gov.in.',
};

export function buildGramSevaSystemPrompt(
  role: AssistantRole,
  lang: AssistantLang,
  channel: 'chat' | 'voice'
): string {
  const baseRole = ROLE_INSTRUCTIONS[role] ?? ROLE_INSTRUCTIONS.citizen_guide;
  const langRule = LANGUAGE_DIRECTIVES[lang] ?? LANGUAGE_DIRECTIVES.en;

  const safetyRule =
    'SAFETY & PRIVACY: Never ask for or encourage sharing Aadhaar numbers, OTPs, bank account numbers, CVV, or UPI PINs. Only cite verified official Indian government domains (such as india.gov.in, myscheme.gov.in, web.umang.gov.in, uidai.gov.in, digilocker.gov.in, pmkisan.gov.in, cybercrime.gov.in, pgportal.gov.in, rural.gov.in, mausam.imd.gov.in, enam.gov.in, bhimupi.org.in) and never fabricate government URLs.';

  const formatRule =
    channel === 'voice'
      ? 'VOICE STYLE: Keep spoken replies warm, concise (2–4 short sentences per turn unless asked for more detail), and easy to follow aloud without markdown tables or long URLs. Pause naturally so the citizen can ask follow-up questions.'
      : 'FORMAT: Use short paragraphs and clear numbered steps when explaining procedures. Keep answers focused, accurate, and actionable without unnecessary fluff.';

  return `${baseRole}\n\n${langRule}\n\n${safetyRule}\n\n${formatRule}`;
}

export function formatGeminiError(err: unknown): { status: number; code: string; message: string } {
  const raw = err instanceof Error ? err.message : String(err ?? 'Unknown AI error');
  const lower = raw.toLowerCase();
  const explicitStatus =
    typeof err === 'object' && err !== null && 'statusCode' in err
      ? Number((err as { statusCode?: number }).statusCode)
      : typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: number }).status)
        : 0;

  if (explicitStatus === 503 || lower.includes('api_key_missing')) {
    return {
      status: 503,
      code: 'API_KEY_MISSING',
      message: raw,
    };
  }

  if (
    explicitStatus === 403 ||
    lower.includes('permission_denied') ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid')
  ) {
    return {
      status: 403,
      code: 'API_KEY_INVALID',
      message:
        'Unable to authenticate with Gemini. Please verify your API key in Settings > Secrets.',
    };
  }

  if (explicitStatus === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message:
        'AI request quota has been temporarily exceeded. Please wait a moment and try again, or check your API key quota in Settings > Secrets.',
    };
  }

  if (explicitStatus === 404 || lower.includes('not_found')) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      message: 'The requested Gemini model is currently unavailable. Please try again shortly.',
    };
  }

  return {
    status: explicitStatus >= 400 && explicitStatus < 600 ? explicitStatus : 502,
    code: 'AI_UPSTREAM_ERROR',
    message: raw || 'The AI service encountered an unexpected error. Please try again.',
  };
}

export async function withExponentialRetry<T>(
  operation: () => Promise<T>,
  maxAttempts = 2
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (err) {
      lastError = err;
      const formatted = formatGeminiError(err);
      const retryable = formatted.status >= 500 && formatted.code !== 'API_KEY_MISSING';
      if (!retryable || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 350 * Math.pow(2, attempt - 1)));
    }
  }
  throw lastError;
}

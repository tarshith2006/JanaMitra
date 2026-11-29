import { LITERACY_LESSONS } from './data/lessons.ts';
import { WELFARE_SCHEMES } from './data/schemes.ts';
import { GOVERNANCE_SERVICES } from './data/services.ts';

export type SearchResultType = 'service' | 'scheme' | 'literacy';
export type SearchCategoryFilter = 'all' | SearchResultType;

export interface GlobalSearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  subtitle: string;
  meta: string;
  to: string;
  score: number;
}

export interface GlobalSearchGrouped {
  all: GlobalSearchResult[];
  services: GlobalSearchResult[];
  schemes: GlobalSearchResult[];
  literacy: GlobalSearchResult[];
}

export const POPULAR_SEARCH_TOPICS = [
  'Aadhaar',
  'PM-KISAN',
  'DigiLocker',
  'Certificates',
  'UPI',
  'Pension',
  'Scholarship',
  'Land Records',
] as const;

/**
 * Multilingual keyword bridge so spoken or typed Telugu & Hindi civic queries
 * resolve directly to matching e-governance services, schemes, and literacy lessons.
 */
const MULTILINGUAL_SYNONYMS: Array<[string, string[]]> = [
  // Aadhaar
  ['ఆధార్', ['aadhaar', 'uidai']],
  ['आधार', ['aadhaar', 'uidai']],
  ['adhar', ['aadhaar']],
  // Certificates (Birth, Caste, Income)
  ['సర్టిఫికెట్', ['certificate', 'certificates']],
  ['సర్టిఫికెట్లు', ['certificate', 'certificates']],
  ['ధృవీకరణ', ['certificate']],
  ['ఆదాయ', ['income', 'certificate']],
  ['కుల', ['caste', 'certificate']],
  ['జనన', ['birth', 'certificate']],
  ['प्रमाण', ['certificate']],
  ['सर्टिफिकेट', ['certificate']],
  ['आय', ['income', 'certificate']],
  ['जाति', ['caste', 'certificate']],
  ['जन्म', ['birth', 'certificate']],
  // Land Records
  ['భూమి', ['land', 'records']],
  ['అడంగల్', ['adangal', 'land']],
  ['పట్టాదార్', ['land', 'pattadar']],
  ['भूमि', ['land', 'records']],
  ['जमीन', ['land', 'records']],
  ['खसरा', ['land', 'records']],
  // Pensions
  ['పెన్షన్', ['pension', 'nsap']],
  ['పింఛన్', ['pension', 'nsap']],
  ['పింఛను', ['pension', 'nsap']],
  ['వృద్ధాప్య', ['pension', 'elderly']],
  ['पेंशन', ['pension', 'nsap']],
  ['वृद्धावस्था', ['pension', 'elderly']],
  ['विधवा', ['widow', 'pension']],
  // DigiLocker
  ['డిజిలాకర్', ['digilocker']],
  ['डिजिलॉकर', ['digilocker']],
  // UPI / BHIM / Payments / DBT
  ['యూపీఐ', ['upi', 'bhim']],
  ['యుపిఐ', ['upi', 'bhim']],
  ['భీమ్', ['bhim', 'upi']],
  ['చెల్లింపు', ['upi', 'payment']],
  ['చెల్లింపులు', ['upi', 'payments']],
  ['यूपीआई', ['upi', 'bhim']],
  ['भीम', ['bhim', 'upi']],
  ['भुगतान', ['payment', 'upi']],
  ['सब्सिडी', ['dbt', 'subsidy']],
  ['సబ్సిడీ', ['dbt', 'subsidy']],
  // Farmers / PM-KISAN / Crop Insurance / e-NAM / Weather
  ['కిసాన్', ['kisan', 'pm-kisan']],
  ['రైతు', ['farmer', 'pm-kisan']],
  ['రైతులు', ['farmer', 'agriculture']],
  ['పంట', ['crop', 'pmfby']],
  ['బీమా', ['insurance', 'pmfby']],
  ['మండి', ['mandi', 'enam']],
  ['వాతావరణం', ['weather', 'imd']],
  ['వర్షం', ['weather', 'rainfall']],
  ['किसान', ['farmer', 'pm-kisan']],
  ['फसल', ['crop', 'pmfby']],
  ['बीमा', ['insurance', 'pmfby']],
  ['मंडी', ['mandi', 'enam']],
  ['मौसम', ['weather', 'imd']],
  ['बारिश', ['weather', 'rainfall']],
  // Scholarships / Education / Literacy
  ['స్కాలర్‌షిప్', ['scholarship', 'student']],
  ['స్కాలర్షిప్', ['scholarship', 'student']],
  ['విద్యార్థి', ['student', 'scholarship']],
  ['పాఠం', ['lesson', 'literacy']],
  ['స్మార్ట్‌ఫోన్', ['smartphone']],
  ['స్మార్ట్ఫోన్', ['smartphone']],
  ['మొబైల్', ['smartphone', 'mobile']],
  ['छात्रवृत्ति', ['scholarship', 'student']],
  ['छात्र', ['student', 'scholarship']],
  ['स्मार्टफोन', ['smartphone']],
  ['मोबाइल', ['smartphone', 'mobile']],
  ['साक्षरता', ['literacy']],
  // Health / Housing / Business / Panchayat / Grievance / Women
  ['ఆయుష్మాన్', ['ayushman', 'pm-jay']],
  ['ఆరోగ్యం', ['health', 'ayushman']],
  ['आयुष्मान', ['ayushman', 'pm-jay']],
  ['स्वास्थ्य', ['health', 'ayushman']],
  ['ఇల్లు', ['house', 'pmay-g']],
  ['ఆవాస్', ['awaas', 'pmay-g']],
  ['आवास', ['awaas', 'pmay-g']],
  ['घर', ['house', 'pmay-g']],
  ['పంచాయతీ', ['panchayat', 'e-gram']],
  ['సచివాలయం', ['sachivalayam', 'andhra']],
  ['पंचायत', ['panchayat', 'e-gram']],
  ['ఫిర్యాదు', ['grievance', 'cpgrams']],
  ['शिकायत', ['grievance', 'cpgrams']],
  ['వ్యాపారం', ['business', 'udyam', 'mudra']],
  ['ముద్ర', ['mudra']],
  ['ఉద్యం', ['udyam', 'msme']],
  ['व्यापार', ['business', 'udyam', 'mudra']],
  ['मुद्रा', ['mudra']],
  ['उद्यम', ['udyam', 'msme']],
  ['విశ్వకర్మ', ['vishwakarma']],
  ['विश्वकर्मा', ['vishwakarma']],
  ['మహిళ', ['woman', 'shg']],
  ['महिला', ['woman', 'shg']],
  ['సైబర్', ['safe', 'fraud']],
  ['మోసం', ['fraud', 'scam', 'safe']],
  ['साइबर', ['safe', 'fraud']],
  ['ठगी', ['fraud', 'scam', 'safe']],
];

function expandQueryTokenGroups(normalized: string): string[][] {
  const cleaned = normalized.replace(/[.,!?;:।|]+/g, ' ').trim();
  const rawTokens = cleaned.split(/\s+/).filter(Boolean);
  return rawTokens.map((token) => {
    const alts = new Set<string>([token]);
    for (const [nativeTerm, englishTerms] of MULTILINGUAL_SYNONYMS) {
      if (
        token === nativeTerm ||
        token.includes(nativeTerm) ||
        (token.length >= 3 && nativeTerm.includes(token))
      ) {
        for (const eng of englishTerms) {
          alts.add(eng);
        }
      }
    }
    return Array.from(alts);
  });
}

function scoreTextMatch(
  tokenGroups: string[][],
  rawQuery: string,
  primaryFields: string[],
  secondaryFields: string[]
): number {
  const primaryLower = primaryFields.join(' ').toLowerCase();
  const secondaryLower = secondaryFields.join(' ').toLowerCase();
  const combined = `${primaryLower} ${secondaryLower}`;

  // Each token group must match via either the original token or a mapped synonym
  for (const group of tokenGroups) {
    if (!group.some((candidate) => combined.includes(candidate))) {
      return 0;
    }
  }

  let score = 0;

  if (primaryFields[0]?.toLowerCase().startsWith(rawQuery)) {
    score += 120;
  } else if (primaryLower.includes(rawQuery)) {
    score += 80;
  } else if (secondaryLower.includes(rawQuery)) {
    score += 35;
  }

  for (const group of tokenGroups) {
    if (group.some((candidate) => primaryLower.includes(candidate))) {
      score += 25;
    } else if (group.some((candidate) => secondaryLower.includes(candidate))) {
      score += 10;
    }
  }

  return score;
}

export function searchGramSeva(
  rawInput: string,
  filter: SearchCategoryFilter = 'all',
  limitPerGroup = 5
): GlobalSearchGrouped {
  const normalized = rawInput.trim().toLowerCase();
  if (!normalized) {
    return { all: [], services: [], schemes: [], literacy: [] };
  }

  const tokenGroups = expandQueryTokenGroups(normalized);
  if (tokenGroups.length === 0) {
    return { all: [], services: [], schemes: [], literacy: [] };
  }

  const services: GlobalSearchResult[] = [];
  if (filter === 'all' || filter === 'service') {
    for (const srv of GOVERNANCE_SERVICES) {
      const score = scoreTextMatch(
        tokenGroups,
        normalized,
        [srv.name, srv.shortName, srv.category, srv.officialPortalLabel],
        [srv.summary, srv.whoItIsFor, ...srv.documentsNeeded, ...srv.steps, srv.cscTip]
      );
      if (score > 0) {
        services.push({
          id: `service-${srv.id}`,
          type: 'service',
          title: srv.name,
          subtitle: srv.summary,
          meta: `${srv.category} · ${srv.estimatedTime}`,
          to: `/services?service=${encodeURIComponent(srv.id)}`,
          score,
        });
      }
    }
    services.sort((a, b) => b.score - a.score);
  }

  const schemes: GlobalSearchResult[] = [];
  if (filter === 'all' || filter === 'scheme') {
    for (const scheme of WELFARE_SCHEMES) {
      const score = scoreTextMatch(
        tokenGroups,
        normalized,
        [scheme.name, scheme.ministry, scheme.level, ...scheme.occupations],
        [scheme.benefitSummary, scheme.eligibilitySummary, ...scheme.howToApply, ...scheme.documents]
      );
      if (score > 0) {
        schemes.push({
          id: `scheme-${scheme.id}`,
          type: 'scheme',
          title: scheme.name,
          subtitle: scheme.benefitSummary,
          meta: `${scheme.level} · ${scheme.ministry}`,
          to: `/schemes?scheme=${encodeURIComponent(scheme.id)}`,
          score,
        });
      }
    }
    schemes.sort((a, b) => b.score - a.score);
  }

  const literacy: GlobalSearchResult[] = [];
  if (filter === 'all' || filter === 'literacy') {
    for (const lesson of LITERACY_LESSONS) {
      const score = scoreTextMatch(
        tokenGroups,
        normalized,
        [lesson.title, lesson.badgeName, lesson.level],
        [
          lesson.summary,
          ...lesson.steps.flatMap((step) => [step.title, step.body, step.tip]),
        ]
      );
      if (score > 0) {
        literacy.push({
          id: `literacy-${lesson.id}`,
          type: 'literacy',
          title: lesson.title,
          subtitle: lesson.summary,
          meta: `Lesson 0${lesson.order} · ${lesson.durationMinutes} min · ${lesson.level}`,
          to: `/literacy?lesson=${encodeURIComponent(lesson.id)}`,
          score,
        });
      }
    }
    literacy.sort((a, b) => b.score - a.score);
  }

  const slicedServices = services.slice(0, limitPerGroup);
  const slicedSchemes = schemes.slice(0, limitPerGroup);
  const slicedLiteracy = literacy.slice(0, limitPerGroup);

  const all = [...slicedServices, ...slicedSchemes, ...slicedLiteracy];

  return {
    all,
    services: slicedServices,
    schemes: slicedSchemes,
    literacy: slicedLiteracy,
  };
}

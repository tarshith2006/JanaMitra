import { z } from 'zod';

/**
 * Privacy-by-design guard: rejects any 12-digit Aadhaar-like pattern
 * (e.g. 123456789012 or 1234 5678 9012 or 1234-5678-9012) in free text.
 */
const AADHAAR_REGEX = /(?<!\d)\d{4}[\s-]?\d{4}[\s-]?\d{4}(?!\d)/;

export function containsSensitiveId(text: string): boolean {
  return AADHAAR_REGEX.test(text);
}

const safeText = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`)
    .refine((val) => !containsSensitiveId(val), {
      message: 'Please do not enter Aadhaar or 12-digit personal ID numbers for your privacy.',
    });

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/[A-Z]/, 'Password must include an uppercase letter')
  .regex(/[a-z]/, 'Password must include a lowercase letter')
  .regex(/[0-9]/, 'Password must include a number');

export const registerSchema = z.object({
  name: safeText(2, 80, 'Name'),
  email: z.string().trim().email('Enter a valid email address').max(120),
  password: passwordSchema,
  role: z.enum(['citizen', 'volunteer']).default('citizen'),
  village: safeText(2, 80, 'Village or Mandal').optional().or(z.literal('')),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const claimAdminSchema = z.object({
  name: safeText(2, 80, 'Admin Name'),
  email: z.string().trim().email('Enter a valid email address'),
  password: passwordSchema,
  passcode: z.string().optional(),
});

export const surveySchema = z.object({
  ageGroup: z.enum(['18-25', '26-35', '36-50', '51-65', '65+']),
  villageOrMandal: safeText(2, 80, 'Village or Mandal'),
  usesSmartphone: z.boolean(),
  usesInternet: z.boolean(),
  awarenessLevel: z.enum(['none', 'low', 'moderate', 'high']),
  servicesAwareOf: z.array(z.string().max(60)).max(20),
  usageFrequency: z.enum(['never', 'monthly', 'weekly', 'daily']),
  problemsFaced: z.array(z.string().max(80)).max(15),
  paymentConfidence: z.number().int().min(1).max(5),
  preferredLanguage: z.enum(['en', 'te', 'hi']),
  consentGiven: z.boolean().refine((v) => v === true, {
    message: 'Informed consent is required before submitting the survey.',
  }),
  submittedOfflineAt: z.string().datetime().optional(),
});

export const eventRegistrationSchema = z.object({
  participant: safeText(2, 80, 'Participant name'),
  village: safeText(2, 80, 'Village'),
  phoneLast4: z
    .string()
    .trim()
    .regex(/^\d{4}$/, 'Enter only the last 4 digits of your phone for privacy')
    .optional()
    .or(z.literal('')),
});

export const volunteerSignupSchema = z.object({
  fullName: safeText(2, 80, 'Full name'),
  college: safeText(2, 120, 'College or organization'),
  department: safeText(2, 80, 'Department'),
  email: z.string().trim().email('Enter a valid email address'),
  languages: z.array(z.enum(['English', 'Telugu', 'Hindi'])).min(1, 'Select at least one language'),
  availability: z.enum(['Weekends', 'Weekdays', 'Flexible']),
});

export const grievanceCreateSchema = z.object({
  category: z.enum([
    'Certificates & Land Records',
    'UPI / DBT Payments',
    'Aadhaar & DigiLocker',
    'PM-KISAN & Farmer Schemes',
    'Cyber Safety / Fraud Guidance',
    'Village CSC / Connectivity',
  ]),
  village: safeText(2, 80, 'Village or Mandal'),
  subject: safeText(4, 120, 'Subject'),
  description: safeText(12, 1000, 'Description'),
});

export const grievanceStatusSchema = z.object({
  status: z.enum(['Submitted', 'In Review', 'Resolved']),
  resolution: safeText(2, 500, 'Resolution note').optional(),
});

export const literacyProgressSchema = z.object({
  lessonId: z.string().min(1).max(60),
  completed: z.boolean(),
  quizScore: z.number().int().min(0).max(100),
});

export const schemeFinderSchema = z.object({
  age: z.number().int().min(1).max(110),
  occupation: z.enum(['farmer', 'student', 'business', 'elderly', 'woman', 'general']),
  state: z.enum(['Andhra Pradesh', 'Telangana', 'All India / Other']),
  annualIncome: z.enum(['below_1_lakh', '1_to_2_5_lakh', '2_5_to_5_lakh', 'above_5_lakh']),
});

export type UserRole = 'citizen' | 'volunteer' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  village?: string | null;
}

export type SurveyInput = z.infer<typeof surveySchema>;
export type SchemeFinderInput = z.infer<typeof schemeFinderSchema>;

/**
 * Validates that an external portal URL uses https and belongs to an official Indian government/NPCI domain.
 */
const ALLOWED_PORTAL_SUFFIXES = ['.gov.in', '.nic.in', 'npci.org.in', 'bhimupi.org.in', 'jansamarth.in'];

export function isOfficialPortalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_PORTAL_SUFFIXES.some((suffix) => host === suffix.replace(/^\./, '') || host.endsWith(suffix));
  } catch {
    return false;
  }
}

/**
 * Computes a safety score percentage and tier from quiz answers.
 */
export function calculateSafetyScore(correctCount: number, totalQuestions: number): {
  percentage: number;
  level: 'Needs Practice' | 'Cautious Citizen' | 'Cyber Guardian';
} {
  if (totalQuestions <= 0) return { percentage: 0, level: 'Needs Practice' };
  const percentage = Math.round((correctCount / totalQuestions) * 100);
  if (percentage >= 80) return { percentage, level: 'Cyber Guardian' };
  if (percentage >= 50) return { percentage, level: 'Cautious Citizen' };
  return { percentage, level: 'Needs Practice' };
}

import type { SchemeFinderInput } from '../schemas.ts';

export interface WelfareScheme {
  id: string;
  name: string;
  ministry: string;
  level: 'Central' | 'Andhra Pradesh' | 'State & Central';
  occupations: Array<SchemeFinderInput['occupation']>;
  minAge: number;
  maxAge: number;
  maxIncomeBrackets: Array<SchemeFinderInput['annualIncome']>;
  states: Array<SchemeFinderInput['state']>;
  benefitSummary: string;
  eligibilitySummary: string;
  howToApply: string[];
  documents: string[];
  officialPortalUrl: string;
  alternatePortalUrl?: string;
  alternatePortalLabel?: string;
}

export const WELFARE_SCHEMES: WelfareScheme[] = [
  {
    id: 'pm-kisan',
    name: 'PM-KISAN Samman Nidhi',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    level: 'Central',
    occupations: ['farmer'],
    minAge: 18,
    maxAge: 100,
    maxIncomeBrackets: ['below_1_lakh', '1_to_2_5_lakh', '2_5_to_5_lakh'],
    states: ['Andhra Pradesh', 'Telangana', 'All India / Other'],
    benefitSummary: '₹6,000 per year in three ₹2,000 instalments via Direct Benefit Transfer.',
    eligibilitySummary: 'Cultivable landholding farmer families (subject to institutional/income-tax exclusion rules).',
    howToApply: [
      'Register at pmkisan.gov.in or your village CSC / Rythu Seva Kendra.',
      'Complete Aadhaar e-KYC and ensure your bank account is NPCI DBT-seeded.',
    ],
    documents: ['Land record (ROR / Passbook)', 'Aadhaar card', 'DBT-linked bank passbook'],
    officialPortalUrl: 'https://www.myscheme.gov.in/schemes/pm-kisan',
    alternatePortalUrl: 'https://pmkisan.gov.in/',
    alternatePortalLabel: 'pmkisan.gov.in (India Direct)',
  },
  {
    id: 'pmfby',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    level: 'Central',
    occupations: ['farmer'],
    minAge: 18,
    maxAge: 90,
    maxIncomeBrackets: ['below_1_lakh', '1_to_2_5_lakh', '2_5_to_5_lakh', 'above_5_lakh'],
    states: ['Andhra Pradesh', 'Telangana', 'All India / Other'],
    benefitSummary: 'Affordable crop insurance against drought, flood, cyclone, and pest damage (1.5%–2% farmer premium).',
    eligibilitySummary: 'All farmers including sharecroppers and tenant farmers growing notified crops in notified areas.',
    howToApply: [
      'Apply before the seasonal cut-off date on pmfby.gov.in or via your nearest CSC / bank.',
      'Provide sowing certificate and land/tenancy record.',
    ],
    documents: ['Land record or tenancy agreement', 'Sowing declaration', 'Bank account details'],
    officialPortalUrl: 'https://www.myscheme.gov.in/schemes/pmfby',
    alternatePortalUrl: 'https://pmfby.gov.in/',
    alternatePortalLabel: 'pmfby.gov.in (India Direct)',
  },
  {
    id: 'nsp-scholarships',
    name: 'National Scholarship Portal (Pre & Post-Matric)',
    ministry: 'Ministry of Electronics & IT / Social Justice',
    level: 'Central',
    occupations: ['student'],
    minAge: 10,
    maxAge: 35,
    maxIncomeBrackets: ['below_1_lakh', '1_to_2_5_lakh'],
    states: ['Andhra Pradesh', 'Telangana', 'All India / Other'],
    benefitSummary: 'Annual tuition and maintenance scholarship credited directly to student bank account.',
    eligibilitySummary: 'School and college students from eligible income/category brackets with verified institution enrolment.',
    howToApply: [
      'Generate One-Time Registration (OTR) on scholarships.gov.in.',
      'Select eligible scheme, upload income/caste/bonafide certificates, and submit for college verification.',
    ],
    documents: ['Previous marksheet', 'Income & Caste certificate', 'Institution bonafide ID', 'Bank passbook'],
    officialPortalUrl: 'https://scholarships.gov.in/',
  },
  {
    id: 'pm-mudra',
    name: 'Pradhan Mantri MUDRA Yojana (Shishu / Kishor / Tarun)',
    ministry: 'Department of Financial Services',
    level: 'Central',
    occupations: ['business', 'woman', 'general'],
    minAge: 18,
    maxAge: 65,
    maxIncomeBrackets: ['below_1_lakh', '1_to_2_5_lakh', '2_5_to_5_lakh', 'above_5_lakh'],
    states: ['Andhra Pradesh', 'Telangana', 'All India / Other'],
    benefitSummary: 'Collateral-free micro-enterprise loans (starting from ₹50,000 Shishu tier) for small shops, crafts, and rural services.',
    eligibilitySummary: 'Indian citizens with a non-farm small business plan and clean credit record.',
    howToApply: [
      'Complete free Udyam registration if applicable.',
      'Apply online via Jansamarth portal or visit your nearest public/regional rural bank branch.',
    ],
    documents: ['Identity & Address proof', 'Business plan / quotation', 'Bank statement'],
    officialPortalUrl: 'https://www.jansamarth.in/',
  },
  {
    id: 'pm-vishwakarma',
    name: 'PM Vishwakarma Artisan Support',
    ministry: 'Ministry of Micro, Small & Medium Enterprises',
    level: 'Central',
    occupations: ['business', 'general', 'woman'],
    minAge: 18,
    maxAge: 70,
    maxIncomeBrackets: ['below_1_lakh', '1_to_2_5_lakh', '2_5_to_5_lakh'],
    states: ['Andhra Pradesh', 'Telangana', 'All India / Other'],
    benefitSummary: 'Skill training stipend, ₹15,000 toolkit e-voucher, and concessional credit for 18 traditional trades (carpenters, tailors, potters, etc.).',
    eligibilitySummary: 'Self-employed artisans and craftspeople working in notified traditional trades.',
    howToApply: [
      'Register through your nearest CSC with biometric verification on pmvishwakarma.gov.in.',
      'Gram Panchayat verifies trade authenticity before training enrolment.',
    ],
    documents: ['Aadhaar card', 'Ration card', 'Bank account details'],
    officialPortalUrl: 'https://www.myscheme.gov.in/schemes/pmv',
    alternatePortalUrl: 'https://pmvishwakarma.gov.in/',
    alternatePortalLabel: 'pmvishwakarma.gov.in (India Direct)',
  },
  {
    id: 'igndps-ignoaps',
    name: 'Indira Gandhi National Old Age & Widow Pension (NSAP)',
    ministry: 'Ministry of Rural Development',
    level: 'State & Central',
    occupations: ['elderly', 'woman'],
    minAge: 60,
    maxAge: 110,
    maxIncomeBrackets: ['below_1_lakh', '1_to_2_5_lakh'],
    states: ['Andhra Pradesh', 'Telangana', 'All India / Other'],
    benefitSummary: 'Monthly social security pension (central contribution supplemented by state pension top-ups).',
    eligibilitySummary: 'Senior citizens aged 60+ (or eligible widows aged 40+) from BPL / low-income households.',
    howToApply: [
      'Apply through your Gram Panchayat / Village Secretariat or check nsap.dord.gov.in.',
      'Complete household eligibility verification and link your bank account.',
    ],
    documents: ['Age proof', 'BPL / Income proof', 'Bank passbook'],
    officialPortalUrl: 'https://www.myscheme.gov.in/schemes/ignoaps',
    alternatePortalUrl: 'https://nsap.dord.gov.in/',
    alternatePortalLabel: 'nsap.dord.gov.in (India Direct)',
  },
  {
    id: 'day-nrlm',
    name: 'DAY-NRLM Women Self-Help Group Livelihoods',
    ministry: 'Ministry of Rural Development',
    level: 'Central',
    occupations: ['woman', 'business', 'farmer'],
    minAge: 18,
    maxAge: 65,
    maxIncomeBrackets: ['below_1_lakh', '1_to_2_5_lakh'],
    states: ['Andhra Pradesh', 'Telangana', 'All India / Other'],
    benefitSummary: 'Revolving fund, low-interest SHG bank linkage, and community enterprise training for rural women.',
    eligibilitySummary: 'Rural women joining a verified Village Organisation / Self-Help Group (DWCRA / SERP).',
    howToApply: [
      'Contact your Village Community Resource Person (CRP) or Mandal Mahila Samakhya.',
      'Explore official SHG guidelines on aajeevika.gov.in.',
    ],
    documents: ['Identity proof', 'SHG passbook / membership record', 'Savings bank account'],
    officialPortalUrl: 'https://www.myscheme.gov.in/schemes/day-nrlm',
    alternatePortalUrl: 'https://aajeevika.gov.in/',
    alternatePortalLabel: 'aajeevika.gov.in (India Direct)',
  },
  {
    id: 'ayushman-bharat',
    name: 'Ayushman Bharat PM-JAY Health Cover',
    ministry: 'National Health Authority',
    level: 'State & Central',
    occupations: ['farmer', 'student', 'business', 'elderly', 'woman', 'general'],
    minAge: 1,
    maxAge: 110,
    maxIncomeBrackets: ['below_1_lakh', '1_to_2_5_lakh'],
    states: ['Andhra Pradesh', 'Telangana', 'All India / Other'],
    benefitSummary: 'Cashless secondary and tertiary hospitalisation cover up to ₹5 lakh per eligible family per year (plus senior 70+ universal cover).',
    eligibilitySummary: 'Eligible rural SECC/ration-card families and senior citizens aged 70 and above.',
    howToApply: [
      'Check family eligibility on beneficiary.nha.gov.in.',
      'Complete e-KYC at your nearest CSC, Village Health Clinic, or empanelled hospital to download Ayushman Card.',
    ],
    documents: ['Ration card / Family ID', 'Aadhaar card for e-KYC'],
    officialPortalUrl: 'https://www.myscheme.gov.in/schemes/ab-pmjay',
    alternatePortalUrl: 'https://pmjay.gov.in/',
    alternatePortalLabel: 'pmjay.gov.in (India Direct)',
  },
  {
    id: 'pmay-g',
    name: 'Pradhan Mantri Awaas Yojana – Gramin (PMAY-G)',
    ministry: 'Ministry of Rural Development',
    level: 'Central',
    occupations: ['farmer', 'elderly', 'woman', 'general'],
    minAge: 18,
    maxAge: 95,
    maxIncomeBrackets: ['below_1_lakh', '1_to_2_5_lakh'],
    states: ['Andhra Pradesh', 'Telangana', 'All India / Other'],
    benefitSummary: 'Financial assistance for constructing a pucca house with basic amenities, credited in construction-linked instalments.',
    eligibilitySummary: 'Houseless rural families or those living in kutcha houses validated by the Gram Sabha.',
    howToApply: [
      'Check beneficiary list status on pmayg.dord.gov.in with your Gram Panchayat.',
      'Submit consent and bank account details through the Block Development Office.',
    ],
    documents: ['Job card (MGNREGA) if available', 'Identity proof', 'Bank passbook'],
    officialPortalUrl: 'https://www.myscheme.gov.in/schemes/pmay-g',
    alternatePortalUrl: 'https://pmayg.dord.gov.in/',
    alternatePortalLabel: 'pmayg.dord.gov.in (India Direct)',
  },
  {
    id: 'ap-grama-sachivalayam',
    name: 'Andhra Pradesh Grama / Ward Sachivalayam Citizen Services',
    ministry: 'Government of Andhra Pradesh',
    level: 'Andhra Pradesh',
    occupations: ['farmer', 'student', 'business', 'elderly', 'woman', 'general'],
    minAge: 1,
    maxAge: 110,
    maxIncomeBrackets: ['below_1_lakh', '1_to_2_5_lakh', '2_5_to_5_lakh', 'above_5_lakh'],
    states: ['Andhra Pradesh'],
    benefitSummary: 'Single-window rural access to 500+ state certificates, pensions, ration card services, and agriculture assistance at the village level.',
    eligibilitySummary: 'All residents of Andhra Pradesh (including Vizianagaram district villages).',
    howToApply: [
      'Visit your local Grama Sachivalayam Digital Assistant with supporting documents.',
      'Track applications online via official AP government portals.',
    ],
    documents: ['Rice / Ration card', 'Identity proof', 'Mobile number for SMS receipt'],
    officialPortalUrl: 'https://www.myscheme.gov.in/search/state/Andhra%20Pradesh',
    alternatePortalUrl: 'https://apseva.ap.gov.in/',
    alternatePortalLabel: 'AP Seva Portal (India Direct)',
  },
  {
    id: 'pmgdisha-digital',
    name: 'Digital Literacy & Skill India (Skill India Digital Hub)',
    ministry: 'Ministry of Skill Development & Entrepreneurship',
    level: 'Central',
    occupations: ['student', 'woman', 'general', 'business'],
    minAge: 14,
    maxAge: 60,
    maxIncomeBrackets: ['below_1_lakh', '1_to_2_5_lakh', '2_5_to_5_lakh', 'above_5_lakh'],
    states: ['Andhra Pradesh', 'Telangana', 'All India / Other'],
    benefitSummary: 'Free certified online and centre-based digital and vocational skill courses in regional languages.',
    eligibilitySummary: 'Youth, students, and rural job seekers looking to build job-ready digital or trade skills.',
    howToApply: [
      'Register free on msde.gov.in or Skill India Digital using your mobile number.',
      'Browse free courses in Digital Literacy, Agri-Tech, and Office Computing.',
    ],
    documents: ['Mobile number', 'Aadhaar e-KYC for verified certificates'],
    officialPortalUrl: 'https://www.msde.gov.in/',
    alternatePortalUrl: 'https://www.myscheme.gov.in/schemes/pmkvy',
    alternatePortalLabel: 'Skill Schemes on myScheme',
  },
];

export interface MatchedScheme {
  scheme: WelfareScheme;
  matchScore: number;
  reasons: string[];
}

export function matchSchemes(input: SchemeFinderInput): MatchedScheme[] {
  const results: MatchedScheme[] = [];

  for (const scheme of WELFARE_SCHEMES) {
    if (!scheme.states.includes(input.state)) continue;
    if (input.age < scheme.minAge || input.age > scheme.maxAge) continue;
    if (!scheme.maxIncomeBrackets.includes(input.annualIncome)) continue;

    const exactOccupation = scheme.occupations.includes(input.occupation);
    const universalMatch = scheme.occupations.includes('general') && input.occupation !== 'general';
    if (!exactOccupation && !universalMatch) continue;

    const reasons: string[] = [];
    let score = 65;

    if (exactOccupation) {
      score += 20;
      reasons.push(`Designed for ${input.occupation} applicants`);
    } else {
      reasons.push('Open to eligible rural citizens across occupations');
    }

    if (scheme.level === 'Andhra Pradesh' && input.state === 'Andhra Pradesh') {
      score += 10;
      reasons.push('Available directly at Andhra Pradesh Grama Sachivalayams');
    } else {
      score += 5;
      reasons.push(`Active in ${input.state}`);
    }

    if (input.age >= 70 && scheme.id === 'ayushman-bharat') {
      score = 98;
      reasons.push('Senior citizens aged 70+ qualify under expanded cover');
    }

    reasons.push(`Matches age (${input.age}) and income criteria`);
    results.push({ scheme, matchScore: Math.min(score, 99), reasons });
  }

  return results.sort((a, b) => b.matchScore - a.matchScore);
}

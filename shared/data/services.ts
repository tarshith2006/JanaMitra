export type ServiceCategory = 'G2C' | 'G2B' | 'G2G' | 'G2E' | 'Payments' | 'Agriculture';

export interface GovernanceService {
  id: string;
  name: string;
  shortName: string;
  category: ServiceCategory;
  summary: string;
  whoItIsFor: string;
  documentsNeeded: string[];
  steps: string[];
  officialPortalUrl: string;
  officialPortalLabel: string;
  alternatePortalUrl?: string;
  alternatePortalLabel?: string;
  cscTip: string;
  estimatedTime: string;
}

export const GOVERNANCE_SERVICES: GovernanceService[] = [
  {
    id: 'certificates',
    name: 'Birth, Caste & Income Certificates',
    shortName: 'Revenue Certificates',
    category: 'G2C',
    summary:
      'Apply online for digitally signed Birth, Residence, Caste, and Income certificates required for scholarships, pensions, and admissions.',
    whoItIsFor: 'Students, parents, job seekers, and families applying for welfare schemes or educational seats.',
    documentsNeeded: [
      'Aadhaar card or Ration card (for identity and address)',
      'Passport-size photograph',
      'Self-declaration or Village Revenue Officer (VRO) verification slip',
      'Hospital birth slip (for Birth Certificate)',
    ],
    steps: [
      'Visit your state e-District / MeeSeva portal or nearest Grama Sachivalayam.',
      'Select the required certificate type (Income, Caste, or Birth).',
      'Upload clear photos of supporting documents and submit the request.',
      'Save the Application Number to track approval and download the signed PDF.',
    ],
    officialPortalUrl: 'https://www.india.gov.in/',
    officialPortalLabel: 'National Portal of India',
    alternatePortalUrl: 'https://web.umang.gov.in/landing/',
    alternatePortalLabel: 'UMANG Citizen Services',
    cscTip: 'Visit your nearest Common Service Centre (CSC) or Grama Sachivalayam with originals; operators scan and submit on your behalf for a nominal government fee.',
    estimatedTime: '7–15 working days',
  },
  {
    id: 'land-records',
    name: 'Digital Land Records (ROR-1B & Adangal)',
    shortName: 'Land Records',
    category: 'G2C',
    summary:
      'View and verify village land ownership records, survey numbers, pattadar passbooks, and crop adangal entries online without middlemen.',
    whoItIsFor: 'Farmers, landowners, and rural families verifying land titles or applying for crop loans.',
    documentsNeeded: [
      'District, Mandal, and Village name',
      'Survey Number or Khata / Pattadar Passbook number',
      'Registered mobile number (for certified copies)',
    ],
    steps: [
      'Open the official Digital India Land Records portal or state portal (such as MeeBhoomi in Andhra Pradesh).',
      'Choose District, Mandal, and Village from the dropdown menus.',
      'Enter your Survey Number or Khata Number to inspect your Adangal or 1-B record.',
      'Print a certified copy at your Village Secretariat if needed for bank loans.',
    ],
    officialPortalUrl: 'https://web.umang.gov.in/landing/',
    officialPortalLabel: 'UMANG Land Services Gateway',
    alternatePortalUrl: 'https://dolr.gov.in/',
    alternatePortalLabel: 'Dept. of Land Resources (DoLR)',
    cscTip: 'Ask the CSC or Village Revenue Assistant to verify survey boundaries and print a digitally signed ROR-1B copy.',
    estimatedTime: 'Instant viewing; 3–7 days for mutation',
  },
  {
    id: 'pensions',
    name: 'Social Security Pensions (NSAP)',
    shortName: 'Social Pensions',
    category: 'G2C',
    summary:
      'Monthly financial assistance for senior citizens, widows, and persons with disabilities credited directly into bank accounts.',
    whoItIsFor: 'Elderly citizens (60+), widows, and persons with disabilities from eligible low-income households.',
    documentsNeeded: [
      'Age proof (Voter ID, Birth record, or Aadhaar)',
      'Income certificate / BPL household card',
      'Bank passbook linked with DBT',
      'Death certificate (widow pension) or Disability certificate (UDID)',
    ],
    steps: [
      'Check eligibility on the National Social Assistance Programme (NSAP) portal.',
      'Submit the application through your Gram Panchayat or Village Secretariat.',
      'Complete biometric or household verification with the local welfare officer.',
      'Track monthly disbursement status using your sanction order number.',
    ],
    officialPortalUrl: 'https://www.myscheme.gov.in/schemes/ignoaps',
    officialPortalLabel: 'NSAP Pension (myScheme Portal)',
    alternatePortalUrl: 'https://nsap.dord.gov.in/',
    alternatePortalLabel: 'NSAP DoRD Portal (India Direct)',
    cscTip: 'Senior citizens who cannot travel can request doorstep biometric verification through the Village Volunteer or CSC VLE.',
    estimatedTime: '15–30 days for sanction',
  },
  {
    id: 'aadhaar',
    name: 'Aadhaar Services (UIDAI)',
    shortName: 'Aadhaar / UIDAI',
    category: 'G2C',
    summary:
      'Download e-Aadhaar, check bank seeding status, update address, lock biometrics for safety, and verify enrolment status.',
    whoItIsFor: 'All residents of India accessing banking, scholarships, LPG subsidies, and welfare services.',
    documentsNeeded: [
      'Existing 12-digit Aadhaar number or Enrolment ID',
      'Registered mobile number for OTP verification',
      'Valid Proof of Address (for address updates)',
    ],
    steps: [
      'Go to myaadhaar.uidai.gov.in — always verify the .gov.in domain.',
      'Log in with OTP sent only to your own mobile number.',
      'Download masked e-Aadhaar (hides first 8 digits) for safer sharing.',
      'Enable Biometric Lock when not actively updating records.',
    ],
    officialPortalUrl: 'https://web.umang.gov.in/landing/',
    officialPortalLabel: 'UMANG MyAadhaar Gateway',
    alternatePortalUrl: 'https://myaadhaar.uidai.gov.in/',
    alternatePortalLabel: 'myAadhaar UIDAI (India Direct)',
    cscTip: 'Mobile number linking and biometric updates must be done in person at an authorised Aadhaar Seva Kendra, Post Office, or Bank CSC.',
    estimatedTime: 'Instant e-Aadhaar; 7–14 days for updates',
  },
  {
    id: 'digilocker',
    name: 'DigiLocker Digital Document Wallet',
    shortName: 'DigiLocker',
    category: 'G2C',
    summary:
      'Store and share legally valid digital copies of Aadhaar, school marksheets, driving licence, PAN, and caste/income certificates.',
    whoItIsFor: 'Students, farmers, drivers, and citizens who want paperless, flood-proof, and theft-proof certificates.',
    documentsNeeded: [
      'Mobile number linked with Aadhaar',
      'Roll number / certificate number to pull issued documents',
    ],
    steps: [
      'Open digilocker.gov.in or install the official DigiLocker app.',
      'Sign up using your name, date of birth, mobile number, and 6-digit security PIN.',
      'Search for your issuer (Board of Secondary Education, Transport Dept, Income Tax).',
      'Fetch your verified digital document — legally equivalent to originals under IT Act.',
    ],
    officialPortalUrl: 'https://www.digilocker.gov.in/',
    officialPortalLabel: 'DigiLocker Official Portal',
    cscTip: 'CSC operators can help students link their Academic Bank of Credits (ABC) and download SSC/Intermediate marksheets safely.',
    estimatedTime: '5 minutes setup',
  },
  {
    id: 'upi-bhim',
    name: 'UPI & BHIM Digital Payments',
    shortName: 'UPI / BHIM',
    category: 'Payments',
    summary:
      'Instant, zero-fee bank-to-bank mobile payments for groceries, bills, mandi sales, and family transfers directly from your smartphone.',
    whoItIsFor: 'Citizens, shopkeepers, farmers, and self-help groups sending or receiving money.',
    documentsNeeded: [
      'Active bank account with mobile number linked',
      'Debit card (or Aadhaar OTP on supported banks) to set UPI PIN',
      'Smartphone with BHIM or bank UPI app',
    ],
    steps: [
      'Install the official BHIM app and verify the SIM linked to your bank account.',
      'Select your bank and create a private 4 or 6-digit UPI PIN.',
      'Scan a shop QR code or enter a verified UPI ID to send money.',
      'Remember: you NEVER enter your UPI PIN to receive money.',
    ],
    officialPortalUrl: 'https://www.bhimupi.org.in/',
    officialPortalLabel: 'BHIM UPI Official Site',
    cscTip: 'Never ask strangers to set your UPI PIN. Visit your bank branch or Banking Correspondent (BC Sakhi) for first-time setup.',
    estimatedTime: 'Instant transfer (24×7)',
  },
  {
    id: 'dbt',
    name: 'Direct Benefit Transfer (DBT Bharat)',
    shortName: 'DBT Subsidies',
    category: 'Payments',
    summary:
      'Transparent direct transfer of scholarships, LPG subsidies, MGNREGA wages, and farmer grants straight into beneficiary bank accounts.',
    whoItIsFor: 'Beneficiaries of central and state welfare schemes, students, and rural wage workers.',
    documentsNeeded: [
      'Active Jan Dhan or savings bank account',
      'Aadhaar seeded with NPCI mapper at your bank branch',
    ],
    steps: [
      'Visit dbtbharat.gov.in to view eligible central welfare schemes.',
      'Verify that your bank account is Aadhaar-seeded (NPCI-mapped) for DBT.',
      'Check payment credit history using PFMS or your bank passbook.',
      'Keep your account active with at least one transaction every 6 months.',
    ],
    officialPortalUrl: 'https://dbtbharat.gov.in/',
    officialPortalLabel: 'DBT Bharat Portal',
    cscTip: 'If a scholarship or PM-KISAN payment failed, ask your bank branch or CSC to check your NPCI Aadhaar Seeding status.',
    estimatedTime: 'Direct credit per scheme schedule',
  },
  {
    id: 'pm-kisan',
    name: 'PM-KISAN Samman Nidhi',
    shortName: 'PM-KISAN',
    category: 'Agriculture',
    summary:
      'Income support of ₹6,000 per year in three equal instalments of ₹2,000 transferred directly to eligible landholding farmer families.',
    whoItIsFor: 'Small and marginal landholding farmer families across India.',
    documentsNeeded: [
      'Land ownership record (ROR / Pattadar Passbook)',
      'Aadhaar card linked with mobile for e-KYC',
      'Aadhaar-seeded bank account',
    ],
    steps: [
      'Visit pmkisan.gov.in and open the Farmers Corner.',
      'Complete e-KYC using Aadhaar OTP or Face Authentication.',
      'Register as a New Farmer or check Beneficiary Status with your registration number.',
      'Verify land seeding status shows "Yes" to receive timely instalments.',
    ],
    officialPortalUrl: 'https://www.myscheme.gov.in/schemes/pm-kisan',
    officialPortalLabel: 'PM-KISAN Official Guide (myScheme)',
    alternatePortalUrl: 'https://pmkisan.gov.in/',
    alternatePortalLabel: 'pmkisan.gov.in (India Direct)',
    cscTip: 'Farmers without OTP access can complete biometric e-KYC in 2 minutes at the nearest CSC or Rythu Bharosa Kendra.',
    estimatedTime: '3 instalments annually',
  },
  {
    id: 'enam',
    name: 'e-NAM National Agriculture Market',
    shortName: 'e-NAM Mandi',
    category: 'Agriculture',
    summary:
      'Pan-India electronic trading portal connecting APMC mandis so farmers discover transparent prices and sell produce competitively.',
    whoItIsFor: 'Farmers, Farmer Producer Organisations (FPOs), and licensed rural traders.',
    documentsNeeded: [
      'Farmer ID / Aadhaar for mandi registration',
      'Bank account details (IFSC & passbook copy) for direct settlement',
      'Mobile number for price & bid SMS alerts',
    ],
    steps: [
      'Register online at enam.gov.in or at your nearest e-NAM integrated mandi gate.',
      'Bring harvested produce for quality assaying and lot creation.',
      'Review live electronic bids and accept the best price offer.',
      'Receive payment directly into your registered bank account.',
    ],
    officialPortalUrl: 'https://enam.gov.in/web/',
    officialPortalLabel: 'e-NAM Official Portal',
    cscTip: 'Ask your Mandal Agricultural Officer or FPO coordinator to check which nearby APMCs are active on e-NAM.',
    estimatedTime: 'Same-day mandi auction',
  },
  {
    id: 'imd-weather',
    name: 'IMD Weather & Agromet Advisories',
    shortName: 'IMD Weather',
    category: 'Agriculture',
    summary:
      'Official rainfall forecasts, cyclone warnings, heatwave alerts, and district-level crop advisories from the India Meteorological Department.',
    whoItIsFor: 'Farmers planning sowing, irrigation, pesticide spraying, and coastal fishing communities.',
    documentsNeeded: ['No documents needed — free public advisory service'],
    steps: [
      'Open mausam.imd.gov.in and select your state and district (e.g., Vizianagaram).',
      'Check the 5-day rainfall and temperature forecast before sowing or spraying.',
      'Install the official Meghdoot or Damini apps for lightning and crop advisories.',
    ],
    officialPortalUrl: 'https://mausam.imd.gov.in/',
    officialPortalLabel: 'IMD Mausam Portal',
    cscTip: 'Panchayat notice boards and Grama Sachivalayams post daily IMD cyclone and heavy-rain bulletins for villagers without internet.',
    estimatedTime: 'Updated daily',
  },
  {
    id: 'egramswaraj',
    name: 'e-Gram Swaraj Panchayat Transparency',
    shortName: 'e-Gram Swaraj',
    category: 'G2G',
    summary:
      'Track Gram Panchayat development plans (GPDP), public works budgets, village assets, and fund utilisation openly.',
    whoItIsFor: 'Panchayat functionaries, village ward members, and citizens checking local development works.',
    documentsNeeded: ['No login required for public Panchayat reports'],
    steps: [
      'Visit egramswaraj.gov.in and select Planning or Accounting reports.',
      'Pick State, District, Block/Mandal, and Gram Panchayat.',
      'View approved village roads, drinking water works, and expenditure statements.',
    ],
    officialPortalUrl: 'https://panchayat.gov.in/',
    officialPortalLabel: 'Ministry of Panchayati Raj',
    alternatePortalUrl: 'https://egramswaraj.gov.in/',
    alternatePortalLabel: 'e-Gram Swaraj Direct (India)',
    cscTip: 'Bring printed GPDP summaries to Gram Sabha meetings so villagers can discuss priority local works transparently.',
    estimatedTime: 'Instant public lookup',
  },
  {
    id: 'udyam-msme',
    name: 'Udyam MSME Registration',
    shortName: 'Udyam MSME',
    category: 'G2B',
    summary:
      'Free, paperless government registration for rural artisans, kirana shops, tailoring units, and agro-processing micro enterprises.',
    whoItIsFor: 'Rural entrepreneurs, women self-help group businesses, artisans, and small shop owners.',
    documentsNeeded: [
      'Aadhaar number of business proprietor',
      'PAN card and bank account IFSC',
      'Basic business activity and address details',
    ],
    steps: [
      'Go strictly to udyamregistration.gov.in — registration is completely FREE.',
      'Verify proprietor details via Aadhaar OTP and enter business category.',
      'Submit the form to receive your permanent Udyam Registration Certificate.',
      'Use the certificate to apply for MUDRA loans and government subsidies.',
    ],
    officialPortalUrl: 'https://udyamregistration.gov.in/',
    officialPortalLabel: 'Udyam Registration Portal',
    cscTip: 'Beware of fake private websites charging ₹1,500–₹3,000 for Udyam; official registration is free and CSCs assist for minimal service charges.',
    estimatedTime: 'Instant digital certificate',
  },
  {
    id: 'cpgrams',
    name: 'CPGRAMS Public Grievance Redressal',
    shortName: 'CPGRAMS Grievance',
    category: 'G2C',
    summary:
      'Lodge formal complaints regarding delayed government services, pension issues, or banking problems and track resolution online.',
    whoItIsFor: 'Any citizen seeking escalation when a public service or welfare entitlement is delayed.',
    documentsNeeded: [
      'Mobile number or email for registration',
      'Reference number or PDF of earlier application (if available)',
    ],
    steps: [
      'Open pgportal.gov.in and register a citizen account.',
      'Choose the concerned central ministry or state department.',
      'Describe your issue clearly with dates and previous application numbers.',
      'Track officer remarks and action taken using your Registration Number.',
    ],
    officialPortalUrl: 'https://pgportal.gov.in/',
    officialPortalLabel: 'CPGRAMS Official Portal',
    cscTip: 'CSC operators can scan your supporting receipt into a single PDF and submit a CPGRAMS ticket if you prefer help in English.',
    estimatedTime: 'Targeted resolution within 21–30 days',
  },
  {
    id: 'rural-portal-g2e',
    name: 'Ministry of Rural Development & G2E Training (iGOT / Rural NIC)',
    shortName: 'Rural Dev & G2E',
    category: 'G2E',
    summary:
      'Access official rural development scheme guidelines, MGNREGA job card records, and government employee digital capacity modules.',
    whoItIsFor: 'Panchayat staff, village functionaries, field workers, and citizens reviewing rural welfare guidelines.',
    documentsNeeded: ['Official employee credentials for G2E portals; open access for public guidelines'],
    steps: [
      'Visit meity.gov.in or rural.gov.in for official policy circulars and scheme portals.',
      'Select the scheme division (MGNREGA, PMAY-G, DAY-NRLM) to view official dashboards.',
      'Government field staff can access digital training via iGOT Karmayogi.',
    ],
    officialPortalUrl: 'https://www.meity.gov.in/divisions/digital-india',
    officialPortalLabel: 'MeitY Digital India Portal',
    alternatePortalUrl: 'https://rural.gov.in/',
    alternatePortalLabel: 'Ministry of Rural Dev (rural.gov.in)',
    cscTip: 'Panchayat secretaries and volunteers can download official bilingual citizen pamphlets directly from meity.gov.in and rural.gov.in.',
    estimatedTime: 'Open 24×7 reference',
  },
];

export interface LessonStep {
  title: string;
  body: string;
  tip: string;
  speechText: string;
}

export interface LessonQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LiteracyLesson {
  id: string;
  order: number;
  title: string;
  durationMinutes: number;
  badgeName: string;
  level: 'Beginner' | 'Essential' | 'Practical';
  summary: string;
  steps: LessonStep[];
  quiz: LessonQuizQuestion[];
}

export const LITERACY_LESSONS: LiteracyLesson[] = [
  {
    id: 'smartphone-basics',
    order: 1,
    title: 'Smartphone Basics & Regional Typing',
    durationMinutes: 5,
    badgeName: 'Phone Navigator',
    level: 'Beginner',
    summary: 'Master screen lock, Telugu/Hindi keyboard switching, mobile data toggles, and safe app installation.',
    steps: [
      {
        title: 'Set a Screen Lock First',
        body: 'Protect your phone with a 4-digit PIN, pattern, or fingerprint. A screen lock prevents strangers from opening your banking or SMS OTP messages if your phone is lost.',
        tip: 'Never write your phone PIN or UPI PIN on the back cover of your phone.',
        speechText: 'Step one. Set a screen lock first. Protect your phone with a PIN, pattern, or fingerprint so nobody can read your bank messages or OTPs if your phone is misplaced.',
      },
      {
        title: 'Switch Keyboard to Telugu or Hindi',
        body: 'Tap the Globe icon on your smartphone keyboard (or go to Settings → Languages → Keyboard) to add Telugu or Hindi. You can also tap the Microphone icon to speak instead of typing.',
        tip: 'Voice typing works well for searching government portals and filling simple messages.',
        speechText: 'Step two. Switch your keyboard to Telugu or Hindi using the globe icon, or tap the microphone icon to speak in your own language instead of typing.',
      },
      {
        title: 'Download Apps Only from Official Stores',
        body: 'Always install apps like BHIM, DigiLocker, or UMANG only from Google Play Store or Apple App Store. Never install unknown APK files sent over WhatsApp.',
        tip: 'Check the developer name (for example, National e-Governance Division or NPCI) before tapping Install.',
        speechText: 'Step three. Download apps only from the official Google Play Store or Apple App Store. Never install unknown APK files received on WhatsApp.',
      },
    ],
    quiz: [
      {
        id: 'sb-q1',
        question: 'Where should you download government apps like DigiLocker or BHIM?',
        options: [
          'From a link forwarded in a WhatsApp group',
          'Only from the official Google Play Store or Apple App Store',
          'From an unknown SMS attachment',
        ],
        correctIndex: 1,
        explanation: 'Official app stores verify publishers; unknown APK files from WhatsApp or SMS can steal your OTPs and money.',
      },
      {
        id: 'sb-q2',
        question: 'How can you type in Telugu or Hindi easily without memorizing every letter?',
        options: [
          'Tap the Microphone icon on the keyboard to use Voice Typing',
          'Buy a separate phone for each language',
          'It is not possible on Android phones',
        ],
        correctIndex: 0,
        explanation: 'Most smartphones include free regional keyboards and voice-to-text typing in Telugu and Hindi.',
      },
    ],
  },
  {
    id: 'internet-search',
    order: 2,
    title: 'Using the Internet & Verifying .gov.in Sites',
    durationMinutes: 6,
    badgeName: 'Smart Browser',
    level: 'Beginner',
    summary: 'Learn how to recognize genuine Indian government websites, save mobile data, and avoid lookalike portals.',
    steps: [
      {
        title: 'Spot Official Government Domains',
        body: 'Genuine Indian government portals end in .gov.in or .nic.in (such as pmkisan.gov.in, digilocker.gov.in, rural.nic.in) and show a padlock icon (https://) in the address bar.',
        tip: 'Sites ending in .com, .xyz, or .site claiming to be PM-KISAN or Udyam are NOT official government portals.',
        speechText: 'Step one. Genuine Indian government websites end in dot gov dot in, or dot nic dot in, and start with https. Avoid dot com or dot xyz sites pretending to offer government schemes.',
      },
      {
        title: 'Save Data on Slow Rural Networks',
        body: 'Close background video apps when filling forms, enable Data Saver in your browser, and save important pages as PDFs or bookmarks so you can view instructions offline.',
        tip: 'Early mornings often have faster mobile network speeds for uploading documents.',
        speechText: 'Step two. On slower rural networks, turn on Data Saver in your browser and save important application receipts as PDFs so you can open them even without internet.',
      },
    ],
    quiz: [
      {
        id: 'is-q1',
        question: 'Which website address is an official Indian government portal?',
        options: [
          'https://pmkisan-free-money.xyz',
          'https://pmkisan.gov.in',
          'http://apply-pmkisan-fast.com',
        ],
        correctIndex: 1,
        explanation: 'Official Indian government websites use https:// and end in .gov.in or .nic.in.',
      },
      {
        id: 'is-q2',
        question: 'What should you do right after submitting an online government application?',
        options: [
          'Close the browser immediately without saving anything',
          'Save a screenshot or PDF of the Application / Acknowledgement Number',
          'Post your personal details on social media',
        ],
        correctIndex: 1,
        explanation: 'Saving your acknowledgement number lets you track your certificate or subsidy status later.',
      },
    ],
  },
  {
    id: 'upi-payments',
    order: 3,
    title: 'Safe UPI & BHIM Digital Payments',
    durationMinutes: 7,
    badgeName: 'UPI Champion',
    level: 'Essential',
    summary: 'Send and receive money confidently with QR codes, check merchant names, and learn the golden UPI PIN rule.',
    steps: [
      {
        title: 'The Golden Rule of UPI PIN',
        body: 'You ONLY enter your UPI PIN when SENDING money or checking your balance. You NEVER need to enter your UPI PIN or scan a QR code to RECEIVE money.',
        tip: 'If a caller says "scan this QR code to receive ₹2,000", hang up immediately — it is a scam.',
        speechText: 'Step one. The golden rule of UPI. You only enter your UPI PIN when sending money. You never enter a PIN or scan a QR code to receive money.',
      },
      {
        title: 'Verify the Name Before Paying',
        body: 'After scanning a shop QR code or entering a mobile number, always read the verified bank account holder name shown on screen before typing the amount.',
        tip: 'Double-check the decimal point so ₹50 does not accidentally become ₹500.',
        speechText: 'Step two. Always verify the receiver name displayed on your screen and double-check the rupee amount before entering your UPI PIN.',
      },
      {
        title: 'What If Money Is Deducted on a Failed Payment?',
        body: 'Do not panic or call random numbers found on Google Search. Failed UPI transactions automatically reverse to your bank within 1 to 3 working days, or you can raise a dispute inside the BHIM/bank app.',
        tip: 'Never search Google for "bank customer care number" — use only the number printed on your passbook or official bank app.',
        speechText: 'Step three. If a payment fails after deducting money, wait for automatic reversal or use the Help button inside your official bank app. Never call unknown helpline numbers from internet search results.',
      },
    ],
    quiz: [
      {
        id: 'up-q1',
        question: 'A buyer wants to send you ₹1,500 for vegetables and asks you to enter your UPI PIN to receive it. What should you do?',
        options: [
          'Enter your UPI PIN quickly so the money arrives',
          'Refuse and stop — you NEVER enter your UPI PIN to receive money',
          'Share your ATM card CVV instead',
        ],
        correctIndex: 1,
        explanation: 'Entering your UPI PIN always debits money from your account, never credits it.',
      },
      {
        id: 'up-q2',
        question: 'Where should you find a genuine customer care number if a UPI transfer fails?',
        options: [
          'Inside the official BHIM/bank app or printed on your bank passbook',
          'From a comment on Facebook',
          'From a stranger who calls you first',
        ],
        correctIndex: 0,
        explanation: 'Scammers plant fake helpline numbers online. Always use the official app or passbook helpline.',
      },
    ],
  },
  {
    id: 'certificate-application',
    order: 4,
    title: 'Applying for Income, Caste & Birth Certificates',
    durationMinutes: 6,
    badgeName: 'e-Seva Pro',
    level: 'Practical',
    summary: 'Prepare clean document scans, avoid middlemen fees, and track certificate approval online.',
    steps: [
      {
        title: 'Keep Documents Ready in Daylight',
        body: 'Before visiting a Grama Sachivalayam, CSC, or applying on your phone, keep your Ration Card, Aadhaar, and passport photo ready. If taking a phone photo of a document, shoot in bright daylight on a flat table.',
        tip: 'Blurry or cropped photos are the #1 reason online certificate applications get rejected.',
        speechText: 'Step one. Keep your documents ready and photograph them in bright daylight on a flat surface so all text is sharp and readable.',
      },
      {
        title: 'Collect Your Printed Receipt & Track Status',
        body: 'Every genuine online or CSC application generates a unique Application ID and official fee receipt. You can check whether the VRO or Tahsildar has approved your request anytime online.',
        tip: 'Always insist on the official computer-printed acknowledgement slip.',
        speechText: 'Step two. Always collect the printed acknowledgement slip with your Application ID so you can track approval without extra trips.',
      },
    ],
    quiz: [
      {
        id: 'ca-q1',
        question: 'What is the most common reason online certificate uploads get returned or rejected?',
        options: [
          'Applying in the morning',
          'Blurry, dark, or cut-off photos of supporting documents',
          'Using a government CSC centre',
        ],
        correctIndex: 1,
        explanation: 'Clear, complete document photos in good lighting help officers verify your application smoothly.',
      },
    ],
  },
  {
    id: 'digilocker-guide',
    order: 5,
    title: 'Storing Certificates Safely in DigiLocker',
    durationMinutes: 5,
    badgeName: 'Paperless Citizen',
    level: 'Practical',
    summary: 'Fetch legally valid marksheets, driving licences, and revenue certificates onto your phone in minutes.',
    steps: [
      {
        title: 'Why DigiLocker Protects Rural Families',
        body: 'Paper certificates can be damaged by monsoon rain, fire, or travel. Documents issued directly inside DigiLocker are legally valid across India just like originals.',
        tip: 'Always remember your 6-digit DigiLocker security PIN and keep your mobile number linked to Aadhaar.',
        speechText: 'Step one. DigiLocker protects important family certificates from rain or loss. Issued documents inside DigiLocker are legally valid across India.',
      },
      {
        title: 'Fetch Documents Directly from Issuers',
        body: 'Inside DigiLocker, tap Search → select your State Board, Transport Department, or UIDAI → enter your certificate or roll number to pull an official verified copy.',
        tip: 'Documents in the "Issued Documents" tab carry an official digital verification seal.',
        speechText: 'Step two. Use the Search tab inside DigiLocker to pull verified documents directly from government boards and departments.',
      },
    ],
    quiz: [
      {
        id: 'dl-q1',
        question: 'Are certificates pulled directly into the "Issued Documents" section of DigiLocker legally valid?',
        options: [
          'Yes, they are legally equivalent to original physical certificates under the IT Act',
          'No, they are only for decoration',
          'Only if printed on colour glossy paper',
        ],
        correctIndex: 0,
        explanation: 'Under the Information Technology Rules, DigiLocker issued documents are legally valid originals.',
      },
    ],
  },
  {
    id: 'safe-browsing',
    order: 6,
    title: 'Staying Safe from OTP & KYC Frauds',
    durationMinutes: 6,
    badgeName: 'Cyber Sentinel',
    level: 'Essential',
    summary: 'Spot urgent scam tactics, protect passwords and OTPs, and memorize the 1930 National Cybercrime Helpline.',
    steps: [
      {
        title: 'Never Share OTP, PIN, or CVV',
        body: 'No bank officer, government official, police officer, or PM-KISAN helpline will EVER ask for your SMS OTP, ATM PIN, or UPI PIN over a phone call.',
        tip: 'Scammers create artificial panic ("Your account will be blocked in 10 minutes!"). Pause, hang up, and verify independently.',
        speechText: 'Step one. No genuine bank or government official will ever ask for your OTP, ATM PIN, or UPI PIN. If someone pressures you with fear, hang up immediately.',
      },
      {
        title: 'Remember Helpline 1930',
        body: 'If you or someone in your village loses money to online fraud, call 1930 immediately or report on cybercrime.gov.in within the first golden hour so banks can freeze the fraudulent transfer.',
        tip: 'Save 1930 in your phone contacts right now as "Cyber Fraud Help 1930".',
        speechText: 'Step two. Save the National Cybercrime Helpline 1930 in your contacts. Reporting financial fraud quickly at 1930 or cybercrime dot gov dot in helps freeze stolen funds.',
      },
    ],
    quiz: [
      {
        id: 'sf-q1',
        question: 'What is India’s official toll-free National Cybercrime Helpline for reporting financial fraud?',
        options: ['1930', '9999', '1234'],
        correctIndex: 0,
        explanation: 'Dial 1930 immediately or visit https://cybercrime.gov.in to report financial cyber fraud.',
      },
      {
        id: 'sf-q2',
        question: 'Someone calls claiming your bank KYC expired and asks for the 6-digit OTP just sent to your phone. What is the safest response?',
        options: [
          'Read out the OTP politely',
          'Hang up immediately and never share the OTP',
          'Install the screen-sharing app they recommend',
        ],
        correctIndex: 1,
        explanation: 'Banks never ask for OTPs or screen-sharing apps for KYC. Hang up immediately.',
      },
    ],
  },
];

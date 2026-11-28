export interface ScamScenario {
  id: string;
  channel: 'Phone Call' | 'SMS Message' | 'WhatsApp / UPI Link';
  title: string;
  senderLabel: string;
  messagePreview: string;
  redFlags: string[];
  choices: {
    label: string;
    isSafe: boolean;
    feedback: string;
  }[];
}

export interface SafetyQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const SCAM_SCENARIOS: ScamScenario[] = [
  {
    id: 'fake-otp-call',
    channel: 'Phone Call',
    title: 'Fake Bank Manager OTP Call',
    senderLabel: 'Unknown Mobile (+91 98XXX XXXXX)',
    messagePreview:
      '"Namaste, I am calling from SBI Head Office. Your Jan Dhan account will be permanently blocked tonight unless you verify your KYC right now. Please read the 6-digit OTP I just sent to your phone."',
    redFlags: [
      'Calling from an ordinary 10-digit personal mobile number',
      'Creating fear and urgency ("blocked tonight")',
      'Asking for a private 6-digit SMS OTP',
    ],
    choices: [
      {
        label: 'Read out the 6-digit OTP so the account stays open',
        isSafe: false,
        feedback: 'Danger! That OTP actually authorizes a money transfer out of your bank account. Genuine bank officers never ask for OTPs.',
      },
      {
        label: 'Hang up immediately and check your bank branch if unsure',
        isSafe: true,
        feedback: 'Correct! Hanging up breaks the scammer’s pressure tactic. KYC updates happen only at your bank branch or official bank app.',
      },
      {
        label: 'Share your debit card number instead of the OTP',
        isSafe: false,
        feedback: 'Unsafe! Never share debit card numbers, expiry dates, CVV, or PINs over a phone call.',
      },
    ],
  },
  {
    id: 'phishing-kyc-sms',
    channel: 'SMS Message',
    title: 'Suspicious PM-KISAN / Electricity Cut SMS',
    senderLabel: 'VM-NOTIFY (Unverified Sender)',
    messagePreview:
      '"URGENT: Your PM-KISAN ₹2,000 instalment is pending. Click http://pmkisan-kyc-update.xyz/claim and install PMKisanVerify.apk within 2 hours or payment will be cancelled."',
    redFlags: [
      'Uses fake domain ".xyz" instead of official "pmkisan.gov.in"',
      'Asks you to download an .apk file outside Google Play Store',
      'Artificial 2-hour deadline to rush you into clicking',
    ],
    choices: [
      {
        label: 'Tap the link and install the APK file quickly',
        isSafe: false,
        feedback: 'Danger! Malicious APK files secretly read all your SMS OTPs and steal bank funds in the background.',
      },
      {
        label: 'Delete the SMS and check status only on pmkisan.gov.in',
        isSafe: true,
        feedback: 'Great catch! Official schemes never send .xyz links or APK files. Always type pmkisan.gov.in yourself or ask your CSC.',
      },
    ],
  },
  {
    id: 'fake-upi-collect',
    channel: 'WhatsApp / UPI Link',
    title: 'Fake "Receive Cashback / Prize" UPI Request',
    senderLabel: 'Unknown WhatsApp Business Account',
    messagePreview:
      '"Congratulations! You won ₹5,000 rural digital reward. Tap Pay & enter your UPI PIN on this Collect Request to credit ₹5,000 into your bank account."',
    redFlags: [
      'Unsolicited lottery or prize claim you never entered',
      'Asks you to tap "Pay" and enter your UPI PIN to receive money',
      'Uses an unverified WhatsApp account',
    ],
    choices: [
      {
        label: 'Approve the collect request and enter UPI PIN',
        isSafe: false,
        feedback: 'Scam alert! Approving a UPI Collect Request with your PIN sends ₹5,000 FROM your bank account to the fraudster.',
      },
      {
        label: 'Decline the request, block the sender, and never enter UPI PIN',
        isSafe: true,
        feedback: 'Well done! Remember the golden rule: you NEVER enter your UPI PIN to receive money.',
      },
    ],
  },
];

export const DO_DONT_CARDS = [
  {
    id: 'passwords',
    doTitle: 'Use Strong, Unique PINs & Passwords',
    doText: 'Combine letters, numbers, and symbols for portal logins; avoid birthdays or "1234" for UPI PINs.',
    dontTitle: 'Never Reuse or Share Passwords',
    dontText: 'Do not write your UPI PIN on your ATM card cover or share logins with unknown helpers.',
  },
  {
    id: 'otp',
    doTitle: 'Read Every OTP Message Carefully',
    doText: 'Check the rupee amount and merchant name inside an SMS before typing any OTP on a site you opened.',
    dontTitle: 'Never Read OTPs to Callers',
    dontText: 'No government officer, police official, courier, or bank manager ever needs your OTP.',
  },
  {
    id: 'urls',
    doTitle: 'Verify https:// and .gov.in / .nic.in',
    doText: 'Type official government portal addresses directly or bookmark them from GramSeva Digital.',
    dontTitle: 'Avoid Shortened or Lookalike Links',
    dontText: 'Do not tap unfamiliar bit.ly, .xyz, or forwarded WhatsApp prize/KYC links.',
  },
  {
    id: 'screenshare',
    doTitle: 'Seek Help at Verified CSCs or Bank Branches',
    doText: 'If you need hands-on guidance, visit your Grama Sachivalayam, CSC, or family member you trust.',
    dontTitle: 'Never Install Remote Screen-Sharing Apps',
    dontText: 'Reject requests from strangers asking you to install AnyDesk, TeamViewer, or QuickSupport.',
  },
];

export const SAFETY_QUIZ_QUESTIONS: SafetyQuizQuestion[] = [
  {
    id: 'sq1',
    question: 'A stranger calls claiming to be from your electricity board and asks you to install a remote screen-sharing app to avoid disconnection. What should you do?',
    options: [
      'Install the app immediately to pay ₹10',
      'Hang up and check your official electricity bill receipt or utility office',
      'Share your bank debit card photo on WhatsApp',
    ],
    correctIndex: 1,
    explanation: 'Remote screen-sharing apps let fraudsters watch your screen and drain your bank account.',
  },
  {
    id: 'sq2',
    question: 'Which of these is true about receiving money on UPI / BHIM?',
    options: [
      'You must scan the sender’s QR code',
      'You must enter your 4 or 6-digit UPI PIN',
      'Money is credited automatically without entering your UPI PIN',
    ],
    correctIndex: 2,
    explanation: 'Receiving money never requires your UPI PIN or scanning any QR code.',
  },
  {
    id: 'sq3',
    question: 'You want to share your Aadhaar copy at a hotel or mobile shop. What is the safest option?',
    options: [
      'Share Masked Aadhaar from myaadhaar.uidai.gov.in (shows only last 4 digits)',
      'Post a photo of your full Aadhaar on a public group',
      'Write your bank PIN on the photocopy',
    ],
    correctIndex: 0,
    explanation: 'Masked Aadhaar hides the first 8 digits while remaining officially valid for identity verification.',
  },
  {
    id: 'sq4',
    question: 'If money is fraudulently deducted from your account, what is the fastest national helpline to call?',
    options: ['1930', '1000', '1111'],
    correctIndex: 0,
    explanation: 'Calling 1930 quickly triggers the National Cybercrime Reporting mechanism to freeze stolen money.',
  },
  {
    id: 'sq5',
    question: 'Which web address should you trust for checking PM-KISAN status?',
    options: [
      'http://pmkisan-bonus-2026.com',
      'https://pmkisan.gov.in',
      'http://kisan-verify.xyz',
    ],
    correctIndex: 1,
    explanation: 'Always check for https:// and the official .gov.in domain.',
  },
];

export type SupportedLang = 'en' | 'te' | 'hi';

export interface ChatbotReply {
  answer: string;
  suggestedLinks?: Array<{ label: string; to: string; external?: boolean }>;
  isFallback?: boolean;
}

interface FaqRule {
  keywords: string[];
  answers: Record<SupportedLang, string>;
  links?: Array<{ label: string; to: string; external?: boolean }>;
}

const FAQ_RULES: FaqRule[] = [
  {
    keywords: ['aadhaar', 'uidai', 'aadhar', 'ఆధార్', 'आधार', 'masked'],
    answers: {
      en: 'You can download e-Aadhaar or Masked Aadhaar safely at myaadhaar.uidai.gov.in using OTP on your registered mobile. For mobile linking or biometric updates, visit an authorised Aadhaar Seva Kendra or Post Office.',
      te: 'మీరు myaadhaar.uidai.gov.in ద్వారా సురక్షితంగా ఈ-ఆధార్ లేదా మాస్క్డ్ ఆధార్ డౌన్‌లోడ్ చేసుకోవచ్చు. మొబైల్ నంబర్ అప్‌డేట్ కోసం సమీప ఆధార్ సేవా కేంద్రం లేదా పోస్టాఫీసును సంప్రదించండి.',
      hi: 'आप myaadhaar.uidai.gov.in से अपने रजिस्टर्ड मोबाइल पर OTP द्वारा सुरक्षित ई-आधार या मास्क्ड आधार डाउनलोड कर सकते हैं। मोबाइल अपडेट के लिए नज़दीकी आधार सेवा केंद्र या डाकघर जाएँ।',
    },
    links: [
      { label: 'myAadhaar Official Portal', to: 'https://myaadhaar.uidai.gov.in/', external: true },
      { label: 'Services Directory', to: '/services' },
    ],
  },
  {
    keywords: ['pm-kisan', 'pmkisan', 'kisan', 'farmer', 'రైతు', 'కిసాన్', 'किसान', 'पीएम किसान'],
    answers: {
      en: 'Eligible landholding farmers receive ₹6,000/year in 3 instalments under PM-KISAN. Make sure your e-KYC and bank NPCI Aadhaar seeding are complete on pmkisan.gov.in or at your nearest CSC.',
      te: 'అర్హులైన రైతులకు పీఎం-కిసాన్ ద్వారా సంవత్సరానికి ₹6,000 మూడు విడతలుగా నేరుగా బ్యాంకు ఖాతాలో జమ అవుతాయి. pmkisan.gov.in లో లేదా CSC లో e-KYC పూర్తి చేసుకోండి.',
      hi: 'पात्र किसानों को पीएम-किसान के तहत साल में ₹6,000 तीन किस्तों में सीधे बैंक खाते में मिलते हैं। pmkisan.gov.in या नज़दीकी CSC पर e-KYC पूरा करें।',
    },
    links: [
      { label: 'PM-KISAN Portal', to: 'https://pmkisan.gov.in/', external: true },
      { label: 'Open Farmer Hub', to: '/farmer-hub' },
    ],
  },
  {
    keywords: ['upi', 'bhim', 'payment', 'pin', 'qr', 'యూపీఐ', 'చెల్లింపు', 'यूपीआई', 'भुगतान'],
    answers: {
      en: 'Golden UPI rule: you ONLY enter your UPI PIN to SEND money — NEVER to receive money! Always check the verified receiver name before approving any transaction.',
      te: 'యూపీఐ ముఖ్య నియమం: డబ్బు పంపడానికి మాత్రమే UPI PIN నమోదు చేయాలి — డబ్బు పొందడానికి ఎప్పుడూ PIN లేదా QR కోడ్ అవసరం లేదు!',
      hi: 'यूपीआई का सुनहरा नियम: पैसा भेजने के लिए ही UPI PIN डालें — पैसा पाने के लिए कभी भी PIN या QR कोड स्कैन नहीं करना पड़ता!',
    },
    links: [
      { label: 'UPI Lesson in Academy', to: '/literacy' },
      { label: 'Stay Safe Simulator', to: '/stay-safe' },
    ],
  },
  {
    keywords: ['fraud', 'scam', 'otp', 'cyber', '1930', 'stolen', 'మోసం', 'సైబర్', 'धोखा', 'साइबर', 'ठगी'],
    answers: {
      en: 'Never share OTP, PIN, or install screen-sharing apps. If you faced online financial fraud, immediately call the National Cybercrime Helpline 1930 or report at cybercrime.gov.in.',
      te: 'ఎవరికీ OTP లేదా PIN చెప్పకండి. ఆన్‌లైన్ మోసం జరిగితే వెంటనే 1930 హెల్ప్‌లైన్‌కు కాల్ చేయండి లేదా cybercrime.gov.in లో ఫిర్యాదు చేయండి.',
      hi: 'किसी को OTP या PIN न बताएं। यदि ऑनलाइन धोखाधड़ी हो गई है, तो तुरंत राष्ट्रीय साइबर हेल्पलाइन 1930 पर कॉल करें या cybercrime.gov.in पर रिपोर्ट करें।',
    },
    links: [
      { label: 'Report on cybercrime.gov.in', to: 'https://cybercrime.gov.in/', external: true },
      { label: 'Try Scam Simulator', to: '/stay-safe' },
    ],
  },
  {
    keywords: ['certificate', 'caste', 'income', 'birth', 'digilocker', 'సర్టిఫికెట్', 'ధృవపత్రం', 'प्रमाण पत्र', 'डिजिलॉकर'],
    answers: {
      en: 'You can apply for Birth, Caste, or Income certificates at your Grama Sachivalayam, CSC, or state e-District portal, and store legally valid digital copies in DigiLocker (digilocker.gov.in).',
      te: 'జనన, కుల, ఆదాయ ధృవపత్రాల కోసం గ్రామ సచివాలయం లేదా CSC లో దరఖాస్తు చేయండి. ఆమోదించిన పత్రాలను డిజీలాకర్ (digilocker.gov.in) లో భద్రపరుచుకోవచ్చు.',
      hi: 'जन्म, जाति या आय प्रमाण पत्र के लिए नज़दीकी CSC या ई-डिस्ट्रिक्ट पोर्टल से आवेदन करें और मान्य डिजिटल कॉपी DigiLocker (digilocker.gov.in) में सुरक्षित रखें।',
    },
    links: [
      { label: 'DigiLocker Portal', to: 'https://www.digilocker.gov.in/', external: true },
      { label: 'Browse Services', to: '/services' },
    ],
  },
  {
    keywords: ['scheme', 'pension', 'scholarship', 'eligible', 'పథకం', 'పెన్షన్', 'योजना', 'पेंशन', 'छात्रवृत्ति'],
    answers: {
      en: 'Use our Scheme Finder wizard to match central and Andhra Pradesh welfare schemes based on your age, occupation, and income range. Always verify final eligibility on the linked official portal.',
      te: 'మీ వయస్సు, వృత్తి మరియు ఆదాయం ఆధారంగా అర్హమైన ప్రభుత్వ పథకాలను తెలుసుకోవడానికి మా స్కీమ్ ఫైండర్‌ను ఉపయోగించండి.',
      hi: 'अपनी उम्र, व्यवसाय और आय के अनुसार उपयुक्त सरकारी योजनाएँ खोजने के लिए हमारे स्कीम फाइंडर का उपयोग करें।',
    },
    links: [{ label: 'Open Scheme Finder', to: '/schemes' }],
  },
];

export function getAskGramSevaReply(query: string, lang: SupportedLang): ChatbotReply {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return {
      answer:
        lang === 'te'
          ? 'నమస్కారం! ఆధార్, యూపీఐ, పీఎం-కిసాన్, సర్టిఫికెట్లు, పథకాలు లేదా సైబర్ భద్రత గురించి అడగండి.'
          : lang === 'hi'
            ? 'नमस्ते! आधार, यूपीआई, पीएम-किसान, प्रमाण पत्र, योजनाओं या साइबर सुरक्षा के बारे में पूछें।'
            : 'Namaste! Ask me about Aadhaar, UPI safety, PM-KISAN, certificates, welfare schemes, or reporting cyber fraud.',
      isFallback: false,
    };
  }

  for (const rule of FAQ_RULES) {
    if (rule.keywords.some((kw) => normalized.includes(kw.toLowerCase()))) {
      return {
        answer: rule.answers[lang] || rule.answers.en,
        suggestedLinks: rule.links,
        isFallback: false,
      };
    }
  }

  const fallbackAnswers: Record<SupportedLang, string> = {
    en: 'I could not find an exact FAQ match for that question. You can submit a Grievance / Help Desk ticket on this page for a volunteer to review, visit your nearest Grama Sachivalayam / CSC, or dial 1930 for urgent cyber fraud.',
    te: 'ఈ ప్రశ్నకు ఖచ్చితమైన సమాధానం దొరకలేదు. దయచేసి ఇదే పేజీలో హెల్ప్ డెస్క్ టికెట్ నమోదు చేయండి లేదా మీ సమీప గ్రామ సచివాలయం / CSC ను సంప్రదించండి.',
    hi: 'इस प्रश्न का सीधा उत्तर नहीं मिला। कृपया इसी पेज पर हेल्प डेस्क टिकट दर्ज करें, नज़दीकी CSC केंद्र जाएँ, या साइबर धोखाधड़ी के लिए 1930 पर कॉल करें।',
  };

  return {
    answer: fallbackAnswers[lang] || fallbackAnswers.en,
    suggestedLinks: [
      { label: 'Browse All Services', to: '/services' },
      { label: 'Find Eligible Schemes', to: '/schemes' },
    ],
    isFallback: true,
  };
}

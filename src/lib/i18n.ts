import type { Dosha, StoreInfo } from "@/types/store";

export type Lang = "en" | "mr";

export const LANG_COOKIE_NAME = "vanaveda_lang";

export function normalizeLang(value?: string | null): Lang {
  return value === "mr" ? "mr" : "en";
}

interface FaqItem {
  question: string;
  answer: string;
}

interface PolicySection {
  title: string;
  body: string;
}

export interface Dictionary {
  common: {
    langToggleShort: string;
    langToggleAria: string;
    home: string;
    allProducts: string;
    about: string;
    contact: string;
    faq: string;
    privacy: string;
    terms: string;
    enquireWhatsapp: string;
    enquire: string;
    details: string;
    callStore: string;
    visitStore: string;
    exploreCatalog: string;
    brand: string;
    dosageForm: string;
    packSize: string;
    materialCode: string;
    referenceMrp: string;
    formulations: string;
    formulation: string;
    medicalDisclaimerLabel: string;
    ayushLicense: string;
    gstin: string;
    whatsappDirect: string;
  };
  nav: {
    verifiedBanner: string;
    searchPlaceholder: string;
    searchEmpty: string;
    viewAllResults: string;
    browseCategories: string;
    allFormulations: string;
    storeLocation: string;
    closeMenu: string;
    openMenu: string;
  };
  hero: {
    badge: string;
    browseCatalog: string;
    enquireStore: string;
  };
  home: {
    highlights: { title: string; subtitle: string }[];
    categoriesEyebrow: string;
    categoriesTitle: string;
    categoriesSubtitle: string;
    viewAllCategories: string;
    featuredEyebrow: string;
    featuredTitle: string;
    featuredSubtitle: string;
    browseAllCount: (count: number) => string;
    pillarsEyebrow: string;
    pillarsTitle: string;
    pillars: { title: string; description: string }[];
    visitEyebrow: string;
    visitTitle: string;
    visitSubtitle: string;
    addressLabel: string;
    hoursLabel: string;
    phoneLabel: string;
    contactStoreBtn: string;
  };
  shop: {
    allTitle: string;
    defaultCategorySubtitle: string;
    showingRange: (
      start: number,
      end: number,
      total: number,
      totalCatalog: number
    ) => string;
    showingZero: (totalCatalog: number) => string;
    filtersBtn: string;
    browseFilters: string;
    closeFilters: string;
    searchLabel: string;
    searchPlaceholder: string;
    categoryLabel: string;
    allCategoriesCount: (count: number) => string;
    doshaLabel: string;
    dosageFormLabel: string;
    brandLabel: string;
    clearAllFilters: string;
    sortLabel: string;
    sortOptions: {
      featured: string;
      name_asc: string;
      mrp_asc: string;
      mrp_desc: string;
    };
    noMatchTitle: string;
    noMatchDesc: string;
    previous: string;
    next: string;
    pageOf: (page: number, totalPages: number) => string;
  };
  product: {
    referenceMrpLabel: string;
    mrpNote: string;
    onEnquiry: string;
    packSizeLabel: string;
    materialCodeLabel: string;
    guidanceTitle: string;
    guidanceBody: string;
    tabs: {
      description: string;
      ingredients: string;
      benefits: string;
      dosage: string;
      precautions: string;
    };
    notAvailable: string;
    relatedEyebrow: string;
    relatedTitle: string;
    viewFullCatalog: string;
    cardMrpLabel: string;
    cardEnquire: string;
    cardDetails: string;
    cardNoImage: string;
  };
  footer: {
    classicalHeading: string;
    dispensaryHeading: string;
    visitHeading: string;
    medicalNotice: string;
    ayushShort: string;
    gstinShort: string;
    rights: (year: number, storeName: string) => string;
    adminLogin: string;
  };
  about: {
    eyebrow: string;
    title: string;
    subtitle: string;
    storyTitle: string;
    storyParagraphs: string[];
    standardsTitle: string;
    standards: { title: string; detail: string }[];
    visitTitle: string;
    visitBody: string;
    browseBtn: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    whatsappTitle: string;
    whatsappDesc: string;
    whatsappBtn: string;
    phoneTitle: string;
    phoneDesc: string;
    emailTitle: string;
    emailDesc: string;
    visitTitle: string;
    visitDesc: string;
    hoursTitle: string;
    credentialsTitle: string;
    guidanceNote: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: FaqItem[];
    stillQuestionsTitle: string;
    stillQuestionsDesc: string;
  };
  privacy: {
    eyebrow: string;
    title: string;
    updated: string;
    sections: PolicySection[];
  };
  terms: {
    eyebrow: string;
    title: string;
    updated: string;
    sections: PolicySection[];
  };
}

const EN_DICTIONARY: Dictionary = {
  common: {
    langToggleShort: "मराठी",
    langToggleAria: "Switch language to Marathi",
    home: "Home",
    allProducts: "All Formulations",
    about: "About Us",
    contact: "Contact & Visit",
    faq: "FAQ",
    privacy: "Privacy Policy",
    terms: "Terms of Use",
    enquireWhatsapp: "Enquire on WhatsApp",
    enquire: "Enquire",
    details: "Details",
    callStore: "Call Store",
    visitStore: "Visit Store",
    exploreCatalog: "Explore Catalog",
    brand: "Brand",
    dosageForm: "Dosage Form",
    packSize: "Pack Size",
    materialCode: "Material Code",
    referenceMrp: "Reference MRP",
    formulations: "formulations",
    formulation: "formulation",
    medicalDisclaimerLabel: "Medical Disclaimer",
    ayushLicense: "AYUSH License",
    gstin: "GSTIN",
    whatsappDirect: "WhatsApp Enquiry",
  },
  nav: {
    verifiedBanner:
      "Classical Ayurvedic Formulations Showcase • Direct Store & WhatsApp Enquiry",
    searchPlaceholder: "Search formulation name, Hindi name, or code...",
    searchEmpty: "No matching formulations found.",
    viewAllResults: "View all matching products",
    browseCategories: "Browse Categories",
    allFormulations: "All Formulations",
    storeLocation: "Store Location",
    closeMenu: "Close navigation menu",
    openMenu: "Open navigation menu",
  },
  hero: {
    badge: "AYUSH-Compliant Classical Dispensary",
    browseCatalog: "Browse Full Catalog",
    enquireStore: "Enquire on WhatsApp",
  },
  home: {
    highlights: [
      {
        title: "Authentic Classical Formulations",
        subtitle: "Sourced from trusted GMP-certified Ayurvedic pharmacies",
      },
      {
        title: "Transparent Reference MRP",
        subtitle: "Clear pack sizes, dosage forms & material codes",
      },
      {
        title: "Direct Dispensary Guidance",
        subtitle: "Instant enquiry via WhatsApp, phone, or in-store visit",
      },
    ],
    categoriesEyebrow: "Ayurvedic Categories",
    categoriesTitle: "Explore Classical Sections",
    categoriesSubtitle:
      "Browse formulations organized by traditional Ayurvedic preparation methods.",
    viewAllCategories: "View full catalog",
    featuredEyebrow: "Featured Formulations",
    featuredTitle: "Popular Classical Preparations",
    featuredSubtitle:
      "Frequently enquired Ayurvedic formulations available for store consultation and pickup.",
    browseAllCount: (count) => `Browse All ${count} Formulations`,
    pillarsEyebrow: "Why Choose Us",
    pillarsTitle: "Rooted in Purity, Guidance & Trust",
    pillars: [
      {
        title: "Verified Authentic Sourcing",
        description:
          "Every formulation is sourced with strict batch verification, authentic botanical standards, and proper storage.",
      },
      {
        title: "Complete Catalog Transparency",
        description:
          "View English and Devanagari formulation names, material codes, pack sizes, dosage forms, and reference MRP in one place.",
      },
      {
        title: "Personal Store Consultation",
        description:
          "Reach our Kamti BK, Solapur dispensary directly on WhatsApp or in person before choosing the right classical remedy.",
      },
    ],
    visitEyebrow: "Visit Our Dispensary",
    visitTitle: "Kamti BK, Solapur Store & WhatsApp Desk",
    visitSubtitle:
      "Have a prescription from your Vaidya or looking for a classical formulation? Connect with our store team directly.",
    addressLabel: "Store Address",
    hoursLabel: "Opening Hours",
    phoneLabel: "Direct Phone",
    contactStoreBtn: "Full Contact Details",
  },
  shop: {
    allTitle: "All Formulations",
    defaultCategorySubtitle:
      "Browse authentic classical Ayurvedic preparations, pack sizes, and dosage forms.",
    showingRange: (start, end, total, totalCatalog) =>
      `Showing ${start}–${end} of ${total} matching formulations (${totalCatalog} in catalog)`,
    showingZero: (totalCatalog) =>
      `Showing 0 matching formulations (${totalCatalog} in catalog)`,
    filtersBtn: "Filters",
    browseFilters: "Browse Filters",
    closeFilters: "Close filters",
    searchLabel: "Search Name / Code",
    searchPlaceholder: "e.g., Ashwagandha or CHUR01...",
    categoryLabel: "Category",
    allCategoriesCount: (count) => `All Categories (${count})`,
    doshaLabel: "Dosha Balance",
    dosageFormLabel: "Dosage Form",
    brandLabel: "Brand",
    clearAllFilters: "Clear All Filters",
    sortLabel: "Sort formulations",
    sortOptions: {
      featured: "Featured / A–Z",
      name_asc: "Name (A–Z)",
      mrp_asc: "Reference MRP: Low to High",
      mrp_desc: "Reference MRP: High to Low",
    },
    noMatchTitle: "No matching formulations found",
    noMatchDesc: "Try clearing one or more filters or search with another name.",
    previous: "Previous",
    next: "Next",
    pageOf: (page, totalPages) => `Page ${page} of ${totalPages}`,
  },
  product: {
    referenceMrpLabel: "Reference MRP",
    mrpNote: "(Indicative retail price; confirm availability at store)",
    onEnquiry: "Confirm on Enquiry",
    packSizeLabel: "Select Pack Size",
    materialCodeLabel: "Material Code",
    guidanceTitle: "Store Enquiry Showcase",
    guidanceBody:
      "This website is a promotional catalog. Confirm availability, prescription guidance, and store pickup or delivery options directly with our dispensary.",
    tabs: {
      description: "Description",
      ingredients: "Ingredients",
      benefits: "Key Benefits",
      dosage: "Dosage & Usage",
      precautions: "Precautions",
    },
    notAvailable: "Detailed classical reference information is available at our store.",
    relatedEyebrow: "More in this Category",
    relatedTitle: "Related Formulations",
    viewFullCatalog: "View Full Catalog",
    cardMrpLabel: "MRP",
    cardEnquire: "Enquire",
    cardDetails: "Details",
    cardNoImage: "Classical Formulation",
  },
  footer: {
    classicalHeading: "Classical Categories",
    dispensaryHeading: "Dispensary Info",
    visitHeading: "Visit & Enquire",
    medicalNotice: "Medical Notice",
    ayushShort: "AYUSH",
    gstinShort: "GSTIN",
    rights: (year, storeName) => `© ${year} ${storeName}. All rights reserved.`,
    adminLogin: "Admin Login",
  },
  about: {
    eyebrow: "About Our Dispensary",
    title: "Dedicated to Authentic Classical Ayurveda",
    subtitle:
      "Serving families and practitioners around Kamti BK, Solapur with genuine classical formulations and transparent product guidance.",
    storyTitle: "Tradition Meets Transparency",
    storyParagraphs: [
      "Our dispensary curates classical Ayurvedic preparations including Churnas, Vati-Gutikas, Asava-Arishtas, Ghritas, Tailas, Rasayanas, and Bhasmas sourced from established GMP-compliant manufacturers.",
      "Rather than automated online checkout, we believe Ayurvedic medicines deserve clear identification—including Hindi/Sanskrit names, exact pack sizes, dosage forms, and direct conversation with our store desk before purchase.",
      "Visit us at Kamti BK, Solapur or message our WhatsApp desk to verify stock availability, pack sizes, and classical guidance.",
    ],
    standardsTitle: "Our Dispensary Standards",
    standards: [
      {
        title: "Genuine Sourcing",
        detail: "Authorized procurement with batch traceability and proper shelf care.",
      },
      {
        title: "Bilingual Identification",
        detail: "Catalog entries include English names, Devanagari names, and material codes.",
      },
      {
        title: "No Automated Self-Medication",
        detail: "Direct WhatsApp and in-person enquiry ensures responsible dispensary support.",
      },
    ],
    visitTitle: "Visit Us at Kamti BK, Solapur",
    visitBody:
      "Have a Vaidya prescription or searching for a specific classical formulation? Stop by our store or send us a quick WhatsApp message.",
    browseBtn: "Browse Formulations",
  },
  contact: {
    eyebrow: "Contact & Dispensary Visit",
    title: "Reach Our Store Team",
    subtitle:
      "Enquire directly about formulation availability, pack sizes, reference MRP, or prescription fulfillment at our Kamti BK, Solapur store.",
    whatsappTitle: "WhatsApp Enquiry Desk",
    whatsappDesc: "Fastest way to check stock, share a prescription, or ask about pack sizes.",
    whatsappBtn: "Start WhatsApp Chat",
    phoneTitle: "Call Dispensary",
    phoneDesc: "Speak directly with our store desk during opening hours.",
    emailTitle: "Email",
    emailDesc: "For practitioner lists, institutional enquiries, or feedback.",
    visitTitle: "Store Location",
    visitDesc: "Walk in for in-person enquiries and store pickup.",
    hoursTitle: "Store Hours",
    credentialsTitle: "Regulatory Credentials",
    guidanceNote:
      "Note: Formulations listed on this website are for showcase and enquiry purposes. Always consult a qualified Vaidya or physician before starting classical Rasayanas or Bhasmas.",
  },
  faq: {
    eyebrow: "Frequently Asked Questions",
    title: "Catalog & Enquiry Guide",
    subtitle:
      "Answers to common questions about browsing our Ayurvedic showcase and contacting our Kamti BK, Solapur dispensary.",
    items: [
      {
        question: "Can I buy medicines online directly through a shopping cart?",
        answer:
          "This website is a promotional showcase and reference catalog without online cart or payment processing. Simply click 'Enquire on WhatsApp' on any formulation or call our store to confirm availability and arrange store pickup or local assistance.",
      },
      {
        question: "Where is your store located?",
        answer:
          "Our dispensary is located at Kamti BK, Solapur, 413253. You can also reach us anytime via WhatsApp or phone during opening hours.",
      },
      {
        question: "Are the MRP prices shown on the website final?",
        answer:
          "Prices displayed are indicative Reference MRP values for customer guidance. Current batch MRP and pack availability are confirmed when you enquire with our store.",
      },
      {
        question: "Why are Hindi / Devanagari names and Material Codes shown?",
        answer:
          "Many Vaidyas prescribe formulations by classical Sanskrit/Hindi names while packs carry standardized material codes. Displaying both helps you quickly match your prescription.",
      },
      {
        question: "Do classical Rasayanas or Bhasmas require a Vaidya prescription?",
        answer:
          "We strongly advise consulting a qualified Ayurvedic practitioner (Vaidya) or physician before using potent mineral, herbomineral, or specialized classical preparations.",
      },
      {
        question: "Can I view this website in Marathi?",
        answer:
          "Yes! Click the language toggle ('मराठी / EN') at the top right of the navigation bar to switch the entire website between English and Marathi.",
      },
    ],
    stillQuestionsTitle: "Need Help Finding a Formulation?",
    stillQuestionsDesc:
      "Send us the formulation name or a photo of your Vaidya's prescription on WhatsApp.",
  },
  privacy: {
    eyebrow: "Privacy Policy",
    title: "Your Privacy at Our Showcase Site",
    updated: "Last updated: 2026",
    sections: [
      {
        title: "1. Promotional Catalog Only",
        body: "This website operates purely as an informational and promotional showcase. We do not process online payments, store credit/debit card details, or maintain customer shopping accounts on this site.",
      },
      {
        title: "2. Language Preference Cookie",
        body: "When you switch between English and Marathi, we save your preference in a simple browser cookie ('vanaveda_lang') so the website remembers your chosen language across pages.",
      },
      {
        title: "3. Direct WhatsApp, Phone & Email Enquiries",
        body: "When you choose to message us on WhatsApp, call our store phone, or write by email, the details you share (such as your name, phone number, or prescription photo) are used strictly to answer your formulation enquiry.",
      },
      {
        title: "4. Contact for Privacy Queries",
        body: "If you have questions about your enquiry records, please contact our dispensary desk at Kamti BK, Solapur, 413253 or email us using the address listed on the Contact page.",
      },
    ],
  },
  terms: {
    eyebrow: "Terms of Use",
    title: "Website & Catalog Terms",
    updated: "Last updated: 2026",
    sections: [
      {
        title: "1. Informational Showcase Only",
        body: "Product names, descriptions, pack sizes, dosage forms, and reference MRPs on this site are provided for educational and promotional reference. Listing an item does not guarantee immediate physical stock or constitute an online offer of sale.",
      },
      {
        title: "2. Medical Disclaimer",
        body: "Ayurvedic content on this website does not constitute medical advice, diagnosis, or treatment. Always consult a qualified Vaidya or healthcare professional before taking any Ayurvedic formulation.",
      },
      {
        title: "3. Reference Pricing & Batch Details",
        body: "Reference MRP figures may vary by manufacturing batch. Confirmed price and expiry details are provided directly by our dispensary staff at the time of enquiry or purchase.",
      },
      {
        title: "4. Store Jurisdiction",
        body: "All enquiries and in-store transactions are conducted directly with our dispensary located at Kamti BK, Solapur, 413253 in compliance with applicable Indian regulations.",
      },
    ],
  },
};

const MR_DICTIONARY: Dictionary = {
  common: {
    langToggleShort: "English",
    langToggleAria: "भाषा इंग्रजीमध्ये बदला",
    home: "मुख्यपृष्ठ",
    allProducts: "सर्व औषधे",
    about: "आमच्याविषयी",
    contact: "संपर्क आणि पत्ता",
    faq: "नेहमीचे प्रश्न",
    privacy: "गोपनीयता धोरण",
    terms: "वापराच्या अटी",
    enquireWhatsapp: "WhatsApp वर चौकशी करा",
    enquire: "चौकशी करा",
    details: "माहिती पहा",
    callStore: "दुकानाला कॉल करा",
    visitStore: "दुकानाला भेट द्या",
    exploreCatalog: "संपूर्ण यादी पहा",
    brand: "ब्रँड",
    dosageForm: "औषधाचे स्वरूप",
    packSize: "पॅक साईझ",
    materialCode: "मटेरियल कोड",
    referenceMrp: "संदर्भ MRP",
    formulations: "औषधे",
    formulation: "औषध",
    medicalDisclaimerLabel: "वैद्यकीय सूचना",
    ayushLicense: "आयुष परवाना",
    gstin: "GSTIN",
    whatsappDirect: "WhatsApp चौकशी",
  },
  nav: {
    verifiedBanner:
      "पारंपरिक आयुर्वेदिक औषधांचा संग्रह • थेट दुकान व WhatsApp चौकशी",
    searchPlaceholder: "औषधाचे नाव, मराठी/हिंदी नाव किंवा कोड शोधा...",
    searchEmpty: "जुळणारी कोणतीही औषधे सापडली नाहीत.",
    viewAllResults: "सर्व जुळणारी औषधे पहा",
    browseCategories: "विभाग निवडा",
    allFormulations: "सर्व औषधे",
    storeLocation: "दुकानाचा पत्ता",
    closeMenu: "मेनू बंद करा",
    openMenu: "मेनू उघडा",
  },
  hero: {
    badge: "आयुष-मान्यताप्राप्त पारंपरिक आयुर्वेदिक दुकान",
    browseCatalog: "संपूर्ण औषध यादी पहा",
    enquireStore: "WhatsApp वर चौकशी करा",
  },
  home: {
    highlights: [
      {
        title: "अस्सल पारंपरिक आयुर्वेदिक औषधे",
        subtitle: "विश्वसनीय GMP-प्रमाणित आयुर्वेदिक कंपन्यांची उत्पादने",
      },
      {
        title: "स्पष्ट संदर्भ MRP आणि कोड",
        subtitle: "पॅक साईझ, औषधाचे स्वरूप आणि मटेरियल कोडची संपूर्ण माहिती",
      },
      {
        title: "थेट दुकान व वैद्यकीय मार्गदर्शन",
        subtitle: "WhatsApp, फोन किंवा प्रत्यक्ष दुकानात येऊन त्वरित चौकशी करा",
      },
    ],
    categoriesEyebrow: "आयुर्वेदिक विभाग",
    categoriesTitle: "पारंपरिक औषध प्रकार पहा",
    categoriesSubtitle:
      "आयुर्वेदिक शास्त्रातील विविध कल्प व औषधी स्वरूपांनुसार वर्गीकृत यादी.",
    viewAllCategories: "संपूर्ण यादी पहा",
    featuredEyebrow: "प्रमुख आयुर्वेदिक कल्प",
    featuredTitle: "लोकप्रिय पारंपरिक औषधे",
    featuredSubtitle:
      "ग्राहकांकडून सर्वाधिक विचारली जाणारी आयुर्वेदिक औषधे आणि रसायने.",
    browseAllCount: (count) => `सर्व ${count} औषधे पहा`,
    pillarsEyebrow: "आमची वैशिष्ट्ये",
    pillarsTitle: "शुद्धता, विश्वास आणि योग्य मार्गदर्शन",
    pillars: [
      {
        title: "अस्सल आणि तपासलेला साठा",
        description:
          "प्रत्येक औषध योग्य बॅच तपासणी आणि सुरक्षित साठवणुकीसह उपलब्ध करून दिले जाते.",
      },
      {
        title: "संपूर्ण माहितीची पारदर्शकता",
        description:
          "इंग्रजी व देवनागरी नावे, मटेरियल कोड, पॅक साईझ, औषधाचे स्वरूप आणि संदर्भ MRP एकाच ठिकाणी पहा.",
      },
      {
        title: "थेट दुकान व WhatsApp सेवा",
        description:
          "कामती बु., सोलापूर येथील आमच्या दुकानाशी WhatsApp किंवा फोनवर संपर्क साधून उपलब्धतेची खात्री करा.",
      },
    ],
    visitEyebrow: "आमच्या दुकानाला भेट द्या",
    visitTitle: "कामती बु., सोलापूर दुकान आणि WhatsApp संपर्क",
    visitSubtitle:
      "वैद्यांचे प्रिस्क्रिप्शन आहे का किंवा विशिष्ट आयुर्वेदिक औषध शोधत आहात? आमच्याशी थेट संपर्क साधा.",
    addressLabel: "दुकानाचा पत्ता",
    hoursLabel: "वेळ",
    phoneLabel: "संपर्क क्रमांक",
    contactStoreBtn: "संपूर्ण संपर्क माहिती",
  },
  shop: {
    allTitle: "सर्व आयुर्वेदिक औषधे",
    defaultCategorySubtitle:
      "अस्सल पारंपरिक आयुर्वेदिक औषधे, पॅक साईझ आणि स्वरूप पहा.",
    showingRange: (start, end, total, totalCatalog) =>
      `${totalCatalog} पैकी जुळणारी ${total} औषधे (${start}–${end} दाखवत आहे)`,
    showingZero: (totalCatalog) =>
      `एकूण ${totalCatalog} पैकी ० जुळणारी औषधे`,
    filtersBtn: "फिल्टर",
    browseFilters: "शोध आणि फिल्टर",
    closeFilters: "फिल्टर बंद करा",
    searchLabel: "नाव / कोड शोधा",
    searchPlaceholder: "उदा. Ashwagandha किंवा CHUR01...",
    categoryLabel: "विभाग",
    allCategoriesCount: (count) => `सर्व विभाग (${count})`,
    doshaLabel: "दोष संतुलन",
    dosageFormLabel: "औषधाचे स्वरूप",
    brandLabel: "ब्रँड",
    clearAllFilters: "सर्व फिल्टर काढा",
    sortLabel: "क्रमवारी निवडा",
    sortOptions: {
      featured: "प्रमुख / A–Z",
      name_asc: "नावानुसार (A–Z)",
      mrp_asc: "संदर्भ MRP: कमी ते जास्त",
      mrp_desc: "संदर्भ MRP: जास्त ते कमी",
    },
    noMatchTitle: "जुळणारे कोणतेही औषध सापडले नाही",
    noMatchDesc: "कृपया काही फिल्टर काढून पहा किंवा दुसऱ्या नावाने शोधा.",
    previous: "मागील",
    next: "पुढील",
    pageOf: (page, totalPages) => `पान ${page} / ${totalPages}`,
  },
  product: {
    referenceMrpLabel: "संदर्भ MRP",
    mrpNote: "(अंदाजे किरकोळ दर; दुकानात उपलब्धतेची खात्री करा)",
    onEnquiry: "चौकशीवर उपलब्ध",
    packSizeLabel: "पॅक साईझ निवडा",
    materialCodeLabel: "मटेरियल कोड",
    guidanceTitle: "थेट दुकान चौकशी माहिती",
    guidanceBody:
      "हे संकेतस्थळ केवळ माहिती व प्रदर्शनासाठी आहे. औषधाची उपलब्धता, वैद्यांचे मार्गदर्शन आणि दुकानातून खरेदीसाठी आमच्याशी थेट संपर्क साधा.",
    tabs: {
      description: "सविस्तर माहिती",
      ingredients: "घटकद्रव्ये",
      benefits: "मुख्य फायदे",
      dosage: "सेवन विधी",
      precautions: "दक्षता व सूचना",
    },
    notAvailable: "या औषधाची अधिक शास्त्रीय माहिती आमच्या दुकानात उपलब्ध आहे.",
    relatedEyebrow: "या विभागातील इतर औषधे",
    relatedTitle: "संबंधित आयुर्वेदिक औषधे",
    viewFullCatalog: "संपूर्ण यादी पहा",
    cardMrpLabel: "MRP",
    cardEnquire: "चौकशी",
    cardDetails: "माहिती",
    cardNoImage: "पारंपरिक औषध",
  },
  footer: {
    classicalHeading: "औषधांचे विभाग",
    dispensaryHeading: "दुकानाविषयी माहिती",
    visitHeading: "भेट आणि चौकशी",
    medicalNotice: "वैद्यकीय सूचना",
    ayushShort: "आयुष",
    gstinShort: "GSTIN",
    rights: (year, storeName) => `© ${year} ${storeName}. सर्व हक्क राखीव.`,
    adminLogin: "ॲडमिन लॉगिन",
  },
  about: {
    eyebrow: "आमच्या दुकानाविषयी",
    title: "अस्सल पारंपरिक आयुर्वेदाची अखंड सेवा",
    subtitle:
      "कामती बु., सोलापूर आणि परिसरातील कुटुंबे व वैद्य यांच्यासाठी शुद्ध आणि विश्वसनीय आयुर्वेदिक औषधांचा विश्वासार्ह संग्रह.",
    storyTitle: "परंपरा आणि पारदर्शक सेवा",
    storyParagraphs: [
      "आमच्या दुकानात नामांकित GMP-प्रमाणित आयुर्वेदिक कंपन्यांची चूर्ण, वटी-गुटिका, आसव-अरिष्ट, घृत, तेल, रसायन आणि भस्म अशी शेकडो पारंपरिक औषधे उपलब्ध आहेत.",
      "ऑनलाईन कार्टऐवजी औषधांची अचूक ओळख — देवनागरी व इंग्रजी नाव, पॅक साईझ, औषधाचे स्वरूप आणि दुकानाशी थेट संवाद — यावर आमचा विश्वास आहे.",
      "स्टॉकची खात्री करण्यासाठी किंवा वैद्यांच्या प्रिस्क्रिप्शननुसार औषधांसाठी कामती बु., सोलापूर येथील दुकानाला भेट द्या किंवा WhatsApp वर मेसेज करा.",
    ],
    standardsTitle: "आमची गुणवत्ता मानके",
    standards: [
      {
        title: "अधिकृत आणि शुद्ध साठा",
        detail: "योग्य बॅच तपासणी आणि सुरक्षित वातावरणात साठवलेली उत्पादने.",
      },
      {
        title: "द्विभाषिक माहिती",
        detail: "प्रत्येक औषधाचे इंग्रजी नाव, देवनागरी नाव आणि मटेरियल कोड स्पष्टपणे नमूद.",
      },
      {
        title: "थेट दुकान मार्गदर्शन",
        detail: "खरेदीपूर्वी WhatsApp किंवा प्रत्यक्ष दुकानात चौकशीची सोय.",
      },
    ],
    visitTitle: "कामती बु., सोलापूर येथे भेट द्या",
    visitBody:
      "वैद्यांचे प्रिस्क्रिप्शन दाखवून औषधे हवी असल्यास किंवा विशिष्ट कल्पाविषयी विचारायचे असल्यास आम्हाला WhatsApp वर संपर्क साधा.",
    browseBtn: "औषधांची यादी पहा",
  },
  contact: {
    eyebrow: "संपर्क आणि दुकानाचा पत्ता",
    title: "आमच्याशी थेट संपर्क साधा",
    subtitle:
      "कामती बु., सोलापूर येथील दुकानातील औषधांची उपलब्धता, पॅक साईझ आणि संदर्भ MRP बद्दल त्वरित माहिती मिळवा.",
    whatsappTitle: "WhatsApp चौकशी कक्ष",
    whatsappDesc:
      "स्टॉक तपासण्यासाठी, प्रिस्क्रिप्शन पाठवण्यासाठी किंवा पॅक साईझ विचारण्यासाठी सर्वात वेगवान मार्ग.",
    whatsappBtn: "WhatsApp वर चॅट सुरू करा",
    phoneTitle: "दुकानाचा फोन",
    phoneDesc: "दुकानाच्या वेळेत थेट फोनवर बोलून माहिती घ्या.",
    emailTitle: "ईमेल",
    emailDesc: "वैद्यकीय यादी, संस्थात्मक चौकशी किंवा अभिप्रायासाठी.",
    visitTitle: "दुकानाचा पत्ता",
    visitDesc: "प्रत्यक्ष चौकशी आणि औषधे घेण्यासाठी दुकानाला भेट द्या.",
    hoursTitle: "दुकानाची वेळ",
    credentialsTitle: "परवाना व नोंदणी माहिती",
    guidanceNote:
      "सूचना: या संकेतस्थळावरील औषधे माहिती व चौकशीसाठी आहेत. सुवर्णयुक्त रसायन, भस्म किंवा कोणतेही विशिष्ट औषध सुरू करण्यापूर्वी पात्र वैद्य किंवा डॉक्टरांचा सल्ला अवश्य घ्या.",
  },
  faq: {
    eyebrow: "नेहमी विचारले जाणारे प्रश्न",
    title: "औषध यादी व चौकशी मार्गदर्शिका",
    subtitle:
      "आमचे आयुर्वेदिक औषध संग्रह आणि कामती बु., सोलापूर दुकानाशी संबंधित महत्त्वाचे प्रश्न.",
    items: [
      {
        question: "या वेबसाइटवरून थेट ऑनलाईन खरेदी (कार्टद्वारे) करता येते का?",
        answer:
          "हे संकेतस्थळ केवळ माहिती व प्रदर्शनासाठी आहे; येथे ऑनलाईन कार्ट किंवा पेमेंट सुविधा नाही. कोणत्याही औषधावरील 'WhatsApp वर चौकशी करा' बटणावर क्लिक करून किंवा फोन करून आपण दुकानात उपलब्धतेची खात्री करू शकता.",
      },
      {
        question: "तुमचे दुकान कोठे आहे?",
        answer:
          "आमचे दुकान कामती बु., सोलापूर, ४१३२५३ येथे आहे. आपण दुकानाच्या वेळेत WhatsApp वरून किंवा फोनवरूनही आमच्याशी संपर्क साधू शकता.",
      },
      {
        question: "वेबसाइटवर दाखवलेला संदर्भ MRP अंतिम दर आहे का?",
        answer:
          "दाखवलेले दर हे मार्गदर्शनासाठी संदर्भ MRP आहेत. औषधाची प्रत्यक्ष किंमत व बॅचनुसार तपशील दुकानात चौकशी केल्यावर निश्चित केला जातो.",
      },
      {
        question: "देवनागरी नावे आणि मटेरियल कोड का दिले आहेत?",
        answer:
          "अनेक वैद्य पारंपरिक संस्कृत/मराठी/हिंदी नावाने औषध लिहून देतात आणि पॅकवर मटेरियल कोड असतो. दोन्ही माहिती एकत्र दिल्यामुळे अचूक औषध शोधणे सोपे होते.",
      },
      {
        question: "रसायन किंवा भस्मासाठी वैद्यांचा सल्ला आवश्यक आहे का?",
        answer:
          "होय, कोणतेही आयुर्वेदिक भस्म, रस-रसायन किंवा विशेष औषध सुरू करण्यापूर्वी पात्र वैद्य किंवा डॉक्टरांचा सल्ला घेणे अत्यंत हिताचे असते.",
      },
      {
        question: "मी ही वेबसाइट मराठी किंवा इंग्रजीमध्ये पाहू शकतो का?",
        answer:
          "होय! वरच्या मेन्यू बारमधील 'English / मराठी' बटणावर क्लिक करून आपण संपूर्ण वेबसाइट त्वरित मराठी किंवा इंग्रजी भाषेत बदलू शकता.",
      },
    ],
    stillQuestionsTitle: "विशिष्ट औषध शोधायला मदत हवी आहे का?",
    stillQuestionsDesc:
      "आम्हाला WhatsApp वर औषधाचे नाव किंवा प्रिस्क्रिप्शनचा फोटो पाठवा.",
  },
  privacy: {
    eyebrow: "गोपनीयता धोरण",
    title: "आपल्या माहितीची सुरक्षितता",
    updated: "अद्ययावत: २०२६",
    sections: [
      {
        title: "१. केवळ माहिती व प्रदर्शन संकेतस्थळ",
        body: "हे संकेतस्थळ केवळ औषधांची माहिती देण्यासाठी तयार केले आहे. आम्ही येथे कोणतेही ऑनलाईन पेमेंट, कार्ड तपशील किंवा ग्राहक खाती साठवत नाही.",
      },
      {
        title: "२. भाषा निवडीची कुकी (Cookie)",
        body: "आपण मराठी किंवा इंग्रजी भाषा निवडल्यास ती निवड लक्षात ठेवण्यासाठी 'vanaveda_lang' ही साधी ब्राउझर कुकी वापरली जाते.",
      },
      {
        title: "३. WhatsApp, फोन आणि ईमेल संपर्क",
        body: "आपण WhatsApp, फोन किंवा ईमेलद्वारे आमच्याशी संपर्क साधता तेव्हा आपण दिलेली माहिती केवळ आपल्या औषधांच्या चौकशीचे उत्तर देण्यासाठी वापरली जाते.",
      },
      {
        title: "४. गोपनीयतेबाबत संपर्क",
        body: "अधिक माहितीसाठी कामती बु., सोलापूर, ४१३२५३ येथील आमच्या दुकानात किंवा संपर्क पानावरील ईमेलवर संपर्क साधा.",
      },
    ],
  },
  terms: {
    eyebrow: "वापराच्या अटी",
    title: "संकेतस्थळ वापराच्या अटी",
    updated: "अद्ययावत: २०२६",
    sections: [
      {
        title: "१. केवळ माहितीपूर्ण उद्देश",
        body: "या संकेतस्थळावरील औषधांची नावे, वर्णन, पॅक साईझ आणि संदर्भ MRP केवळ माहितीसाठी आहेत. यादीत औषध असणे म्हणजे ऑनलाईन विक्रीचा करार नाही.",
      },
      {
        title: "२. वैद्यकीय सूचना",
        body: "वेबसाइटवरील कोणतीही माहिती वैद्यकीय निदान किंवा उपचाराचा पर्याय नाही. कोणतेही आयुर्वेदिक औषध घेण्यापूर्वी पात्र वैद्यांचा सल्ला घ्या.",
      },
      {
        title: "३. दर व बॅच तपशील",
        body: "संदर्भ MRP बॅचनुसार बदलू शकतो. प्रत्यक्ष दर आणि मुदत (Expiry) दुकानातील चौकशीदरम्यान कळवली जाते.",
      },
      {
        title: "४. कार्यक्षेत्र",
        body: "सर्व चौकशी व व्यवहार कामती बु., सोलापूर, ४१३२५३ येथील आमच्या दुकानाद्वारे प्रचलित भारतीय नियमांनुसार केले जातात.",
      },
    ],
  },
};

export function getDictionary(lang: Lang): Dictionary {
  return lang === "mr" ? MR_DICTIONARY : EN_DICTIONARY;
}

const CATEGORY_MR: Record<string, { name: string; subtitle: string }> = {
  ark: { name: "अर्क", subtitle: "वनौषधी अर्क आणि डिस्टिलेट्स" },
  "asav-arishta": {
    name: "आसव व अरिष्ट",
    subtitle: "पारंपरिक किण्वित औषधी काढे",
  },
  "asava-arishta": {
    name: "आसव व अरिष्ट",
    subtitle: "पारंपरिक किण्वित औषधी काढे",
  },
  "avaleha-pak": {
    name: "अवलेह व पाक",
    subtitle: "च्यवनप्राश, पाक व रसायन मिश्रण",
  },
  bhasma: {
    name: "भस्म",
    subtitle: "शास्त्रीय शुद्ध खनिज व हर्बल भस्मे",
  },
  "branded-ethical": {
    name: "ब्रँडेड एथिकल",
    subtitle: "विशेष आयुर्वेदिक फॉर्म्युलेशन्स",
  },
  churna: {
    name: "चूर्ण",
    subtitle: "सूक्ष्म आयुर्वेदिक वनौषधी चूर्ण",
  },
  ghrit: {
    name: "घृत",
    subtitle: "पारंपरिक औषधी तूप",
  },
  "ghrita-kwath": {
    name: "घृत व क्वाथ",
    subtitle: "औषधी तूप आणि हर्बल काढे",
  },
  guggulu: {
    name: "गुग्गुळ",
    subtitle: "शुद्ध गुग्गुळ वटी व कल्प",
  },
  kadha: {
    name: "काढा / क्वाथ",
    subtitle: "आरोग्यदायी हर्बल काढे",
  },
  "kupi-pakwa-rasayan": {
    name: "कूपीपक्व रसायन",
    subtitle: "पारंपरिक खनिज रसायन कल्प",
  },
  "lauh-mandoor": {
    name: "लोह व मंडूर",
    subtitle: "लोहयुक्त शास्त्रीय आयुर्वेदिक कल्प",
  },
  others: {
    name: "इतर उत्पादने",
    subtitle: "विविध विशेष आयुर्वेदिक औषधे",
  },
  parpati: {
    name: "पर्पटी",
    subtitle: "पचन व ग्रहणी रोगांसाठी पर्पटी कल्प",
  },
  pishti: {
    name: "पिष्टी",
    subtitle: "शीतल गुणांची खनिज पिष्टी",
  },
  "ras-rasayan-swarna-rahit-non-gold": {
    name: "रस रसायन (सुवर्णरहित)",
    subtitle: "खनिज व वनौषधी रसायन कल्प",
  },
  "ras-rasayan-swarna-yukta-gold": {
    name: "सुवर्णयुक्त रस रसायन",
    subtitle: "सुवर्ण भस्मयुक्त विशेष रसायन",
  },
  "shodhit-dravya-satva": {
    name: "शोधित द्रव्य व सत्त्व",
    subtitle: "शुद्ध केलेले द्रव्य व गुळवेल सत्त्व",
  },
  tail: {
    name: "तेल",
    subtitle: "अभ्यंग, केश व औषधी तेल",
  },
  oils: {
    name: "तेल व तैल",
    subtitle: "अभ्यंग आणि औषधी तेल",
  },
  "vati-gutika": {
    name: "वटी व गुटिका",
    subtitle: "पारंपरिक आयुर्वेदिक गोळ्या",
  },
  tablets: {
    name: "वटी व गोळ्या",
    subtitle: "पारंपरिक आयुर्वेदिक गोळ्या",
  },
};

export function translateCategoryName(
  name: string,
  slug: string,
  lang: Lang
): string {
  if (lang !== "mr") return name;
  const bySlug = CATEGORY_MR[slug.toLowerCase()];
  if (bySlug) return bySlug.name;
  const normalized = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return CATEGORY_MR[normalized]?.name || name;
}

export function translateCategorySubtitle(
  subtitle: string,
  slug: string,
  name: string,
  lang: Lang
): string {
  if (lang !== "mr") return subtitle;
  const bySlug = CATEGORY_MR[slug.toLowerCase()];
  if (bySlug) return bySlug.subtitle;
  const normalized = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return CATEGORY_MR[normalized]?.subtitle || subtitle;
}

const FORM_MR: Record<string, string> = {
  liquid: "द्रव (Liquid)",
  tablet: "वटी / गोळी",
  capsule: "कॅप्सूल",
  powder: "चूर्ण",
  "powder / solid": "चूर्ण / घन कल्प",
  "powder (processed mineral)": "भस्म / खनिज चूर्ण",
  "semi-solid (paste)": "अवलेह / पाक",
  "medicated ghee": "औषधी घृत",
  oil: "तेल",
  syrup: "सिरप / काढा",
  gel: "जेल / मलम",
  granules: "दाणेदार कल्प",
  churna: "चूर्ण",
  vati: "वटी / गोळ्या",
  asava: "आसव",
  arishta: "अरिष्ट",
  taila: "तैल / तेल",
  ghrita: "घृत",
  kwath: "क्वाथ / काढा",
  bhasma: "भस्म / पिष्टी",
  avaleha: "अवलेह",
  herb: "शुद्ध वनौषधी",
  lepa: "लेप",
  tea: "हर्बल काढा",
  other: "शास्त्रीय कल्प",
};

export function translateFormLabel(form: string, lang: Lang): string {
  const key = form.trim().toLowerCase();
  if (lang === "mr") {
    return FORM_MR[key] || form;
  }
  return FORM_EN_FALLBACK[key] || form;
}

const FORM_EN_FALLBACK: Record<string, string> = {
  liquid: "Liquid",
  tablet: "Tablet",
  capsule: "Capsule",
  powder: "Powder",
  "powder / solid": "Powder / Solid",
  "powder (processed mineral)": "Powder (Processed Mineral)",
  "semi-solid (paste)": "Semi-solid (Paste)",
  "medicated ghee": "Medicated Ghee",
  oil: "Oil",
  syrup: "Syrup",
  gel: "Gel",
  granules: "Granules",
  churna: "Churna (Powder)",
  vati: "Vati / Tablets",
  asava: "Asava",
  arishta: "Arishta (Tonic)",
  taila: "Taila (Oil)",
  ghrita: "Ghrita (Medicated Ghee)",
  kwath: "Kwath (Decoction)",
  bhasma: "Bhasma / Pishti",
  avaleha: "Avaleha (Herbal Jam)",
  herb: "Single Herb",
  lepa: "Lepa / Herbal Pack",
  tea: "Herbal Tea",
  other: "Classical Formulation",
};

const DOSHA_MR: Record<Dosha, string> = {
  vata: "वात",
  pitta: "पित्त",
  kapha: "कफ",
};

export function translateDoshaLabel(dosha: Dosha, lang: Lang): string {
  if (lang === "mr") {
    return DOSHA_MR[dosha] || dosha;
  }
  return dosha.charAt(0).toUpperCase() + dosha.slice(1);
}

const STORE_NAME_MR: Record<string, string> = {
  "vanaveda ayurveda": "वनवेदा आयुर्वेद",
  "varad ayurveda": "वरद आयुर्वेद",
};

export function localizeStoreInfo(store: StoreInfo, lang: Lang): StoreInfo {
  if (lang !== "mr") return store;

  const lowerName = store.name.trim().toLowerCase();
  const localizedName = STORE_NAME_MR[lowerName] || store.name;

  const lowerTagline = store.tagline.trim().toLowerCase();
  const localizedTagline =
    lowerTagline === "authentic classical & wellness formulations" ||
    lowerTagline === "authentic classical ayurvedic formulations"
      ? "अस्सल पारंपरिक व आरोग्यदायी आयुर्वेदिक औषधे"
      : store.tagline;

  const lowerHeroTitle = store.heroTitle.trim().toLowerCase();
  const localizedHeroTitle =
    lowerHeroTitle === "natural healing rooted in authentic ayurveda" ||
    lowerHeroTitle === "classical ayurvedic formulations & herbal range"
      ? "अस्सल आयुर्वेदात रुजलेले नैसर्गिक आरोग्य"
      : store.heroTitle;

  const lowerHeroSubtitle = store.heroSubtitle.trim().toLowerCase();
  const localizedHeroSubtitle =
    lowerHeroSubtitle.includes("classical churnas") ||
    lowerHeroSubtitle.includes("complete classical ayurvedic catalog")
      ? "आमचे पारंपरिक आयुर्वेदिक चूर्ण, वटी, घृत, आसव आणि औषधी तेले पहा. उत्पादनांची माहिती, पॅक साईझ व संदर्भ MRP पाहून WhatsApp वर थेट चौकशी करा किंवा आमच्या दुकानाला भेट द्या."
      : store.heroSubtitle;

  const lowerAddress = store.address.trim().toLowerCase();
  const localizedAddress =
    lowerAddress === "kamti bk, solapur, 413253" ||
    lowerAddress === "kamt bk,solapur,413253"
      ? "कामती बु., सोलापूर, 413253"
      : store.address;

  const lowerHours = store.hours.trim().toLowerCase();
  const localizedHours =
    lowerHours === "mon - sat, 9:30 am - 8:30 pm"
      ? "सोमवार - शनिवार, सकाळी ९:३० ते रात्री ८:३०"
      : store.hours;

  const lowerDisclaimer = store.medicalDisclaimer.trim().toLowerCase();
  const localizedDisclaimer =
    lowerDisclaimer.includes("educational and promotional purposes only")
      ? "या संकेतस्थळावरील माहिती केवळ शैक्षणिक आणि माहितीपूर्ण उद्देशाने दिली आहे. आयुर्वेदिक औषधे आणि वनौषधी व्यावसायिक वैद्यकीय निदान किंवा उपचारांना पर्याय नाहीत. वापरण्यापूर्वी पात्र वैद्य किंवा डॉक्टरांचा सल्ला अवश्य घ्या."
      : store.medicalDisclaimer;

  return {
    ...store,
    name: localizedName,
    tagline: localizedTagline,
    heroTitle: localizedHeroTitle,
    heroSubtitle: localizedHeroSubtitle,
    address: localizedAddress,
    hours: localizedHours,
    medicalDisclaimer: localizedDisclaimer,
  };
}

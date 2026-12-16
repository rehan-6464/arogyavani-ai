export interface StateScheme {
  id: "KA" | "TN" | "KL" | "AP" | "TS";
  name: string;
  hubCity: string;
  coords: [number, number];
  defaultLang: string;
  schemeName: string;
  coverShort: string;
  eligibility: string;
  helpline: string;
  portal: string;
  docs: string[];
}

export const SOUTH_STATES: Record<StateScheme["id"], StateScheme> = {
  KA: {
    id: "KA",
    name: "Karnataka",
    hubCity: "Bengaluru",
    coords: [12.9716, 77.5946],
    defaultLang: "kn-IN",
    schemeName: "Ayushman Bharat – Arogya Karnataka (AB-ArK)",
    coverShort: "₹5L BPL / ₹1.5L APL",
    eligibility: "BPL/NFSA card holders get ₹5 Lakh/yr 100% cashless cover across 1,650+ procedures; APL residents get 30% cover up to ₹1.5 Lakh/yr.",
    helpline: "1800-425-8330",
    portal: "https://sast.karnataka.gov.in/sast/english/",
    docs: ["Aadhaar Card", "Ration Card (BPL/APL)", "AB-ArK Card (Govt Hospital / B1 / K1)"]
  },
  TN: {
    id: "TN",
    name: "Tamil Nadu",
    hubCity: "Chennai",
    coords: [13.0827, 80.2707],
    defaultLang: "ta-IN",
    schemeName: "Chief Minister's Comprehensive Health Insurance Scheme (CMCHIS)",
    coverShort: "₹5 Lakh / yr",
    eligibility: "TN Family Ration Card holders with annual family income ceiling raised to ₹2.5 Lakh (Oct 2026); covers 1,090+ procedures & 52 diagnostics.",
    helpline: "1800-425-3993",
    portal: "https://www.cmchistn.com/",
    docs: ["TN Family Ration Card", "Aadhaar Card", "VAO Income Certificate"]
  },
  KL: {
    id: "KL",
    name: "Kerala",
    hubCity: "Thiruvananthapuram",
    coords: [8.49, 76.95],
    defaultLang: "ml-IN",
    schemeName: "Karunya Arogya Suraksha Padhathi (KASP)",
    coverShort: "₹5 Lakh / yr",
    eligibility: "42+ lakh eligible low-income Kerala households (annual income under ₹3 Lakh) get ₹5 Lakh/yr cashless hospitalization.",
    helpline: "1056",
    portal: "https://karunya.kerala.gov.in/",
    docs: ["Aadhaar Card", "Kerala Ration Card", "Income Certificate"]
  },
  AP: {
    id: "AP",
    name: "Andhra Pradesh",
    hubCity: "Vijayawada",
    coords: [16.51, 80.65],
    defaultLang: "te-IN",
    schemeName: "Dr. NTR Vaidya Seva (formerly Dr. YSR Aarogyasri)",
    coverShort: "Up to ₹25 Lakh / yr",
    eligibility: "AP Rice Card holders & families earning up to ₹5 Lakh/yr receive cashless cover across 3,257 listed therapies.",
    helpline: "104",
    portal: "https://drntrvaidyaseva.ap.gov.in/",
    docs: ["AP Rice Card / Smart Card", "Aadhaar Card"]
  },
  TS: {
    id: "TS",
    name: "Telangana",
    hubCity: "Hyderabad",
    coords: [17.385, 78.4867],
    defaultLang: "te-IN",
    schemeName: "Rajiv Aarogyasri Health Care Trust",
    coverShort: "Up to ₹10 Lakh",
    eligibility: "Telangana BPL / Food Security Card families (90.10 lakh families) receive cashless cover up to ₹10 Lakh across 1,835 packages.",
    helpline: "104",
    portal: "https://aarogyasri.telangana.gov.in/",
    docs: ["Telangana Food Security (BPL) Card", "Aadhaar Card"]
  }
};

export const LANGUAGES = [
  { code: "en-IN", label: "English", native: "English" },
  { code: "hi-IN", label: "Hindi", native: "हिन्दी" },
  { code: "kn-IN", label: "Kannada", native: "ಕನ್ನಡ" },
  { code: "ta-IN", label: "Tamil", native: "தமிழ்" },
  { code: "ml-IN", label: "Malayalam", native: "മലയാളം" },
  { code: "te-IN", label: "Telugu", native: "తెలుగు" },
  { code: "ur-IN", label: "Urdu", native: "اردو" }
];

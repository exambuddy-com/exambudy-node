export type EducationLevel =
  | "primary"
  | "junior_secondary"
  | "ol"
  | "al_science"
  | "al_commerce"
  | "al_arts"
  | "al_technology";

export type SubjectCategory =
  | "core"
  | "language"
  | "religion"
  | "aesthetic"
  | "practical"
  | "optional"
  | "humanities"
  | "commerce"
  | "technology"
  | "science";

export interface SubjectDefinition {
  id: string;
  name: string;
  sinhalaName?: string;
  tamilName?: string;
  level: EducationLevel;
  category: SubjectCategory;
  isCompulsory: boolean;
  stream?: string;
}

export const educationLevels: Record<EducationLevel, string> = {
  primary: "Primary Level (Grade 1-5)",
  junior_secondary: "Junior Secondary (Grade 6-9)",
  ol: "G.C.E. Ordinary Level (O/L)",
  al_science: "A/L - Science Stream",
  al_commerce: "A/L - Commerce Stream",
  al_arts: "A/L - Arts Stream",
  al_technology: "A/L - Technology Stream",
};

export const subjectCategories: Record<SubjectCategory, string> = {
  core: "Core Subjects",
  language: "Languages",
  religion: "Religion",
  aesthetic: "Aesthetic Subjects",
  practical: "Practical Subjects",
  optional: "Optional Subjects",
  humanities: "Humanities & Social Sciences",
  commerce: "Commerce Subjects",
  technology: "Technology Subjects",
  science: "Science Subjects",
};

export const sriLankanSubjects: SubjectDefinition[] = [
  // ==================== PRIMARY LEVEL ====================
  // Core
  { id: "pri_sinhala", name: "Sinhala", level: "primary", category: "core", isCompulsory: true },
  { id: "pri_tamil", name: "Tamil", level: "primary", category: "core", isCompulsory: true },
  { id: "pri_english", name: "English", level: "primary", category: "core", isCompulsory: true },
  { id: "pri_mathematics", name: "Mathematics", level: "primary", category: "core", isCompulsory: true },
  { id: "pri_environment", name: "Environmental Studies", level: "primary", category: "core", isCompulsory: true },

  // Religion
  { id: "pri_buddhism", name: "Buddhism", level: "primary", category: "religion", isCompulsory: true },
  { id: "pri_hinduism", name: "Hinduism", level: "primary", category: "religion", isCompulsory: true },
  { id: "pri_islam", name: "Islam", level: "primary", category: "religion", isCompulsory: true },
  { id: "pri_christianity", name: "Christianity", level: "primary", category: "religion", isCompulsory: true },

  // Aesthetic
  { id: "pri_art", name: "Art", level: "primary", category: "aesthetic", isCompulsory: false },
  { id: "pri_music", name: "Music", level: "primary", category: "aesthetic", isCompulsory: false },
  { id: "pri_dancing", name: "Dancing", level: "primary", category: "aesthetic", isCompulsory: false },
  { id: "pri_pe", name: "Physical Education", level: "primary", category: "aesthetic", isCompulsory: false },
  { id: "pri_health", name: "Health & Hygiene", level: "primary", category: "aesthetic", isCompulsory: false },

  // ==================== JUNIOR SECONDARY ====================
  // Languages
  { id: "js_sinhala", name: "Sinhala", level: "junior_secondary", category: "language", isCompulsory: true },
  { id: "js_tamil", name: "Tamil", level: "junior_secondary", category: "language", isCompulsory: true },
  { id: "js_english", name: "English", level: "junior_secondary", category: "language", isCompulsory: true },
  { id: "js_second_lang", name: "Second National Language", level: "junior_secondary", category: "language", isCompulsory: true },

  // Core
  { id: "js_mathematics", name: "Mathematics", level: "junior_secondary", category: "core", isCompulsory: true },
  { id: "js_science", name: "Science", level: "junior_secondary", category: "core", isCompulsory: true },
  { id: "js_history", name: "History", level: "junior_secondary", category: "core", isCompulsory: true },
  { id: "js_geography", name: "Geography", level: "junior_secondary", category: "core", isCompulsory: true },
  { id: "js_civics", name: "Civics", level: "junior_secondary", category: "core", isCompulsory: true },
  { id: "js_health_pe", name: "Health & Physical Education", level: "junior_secondary", category: "core", isCompulsory: true },

  // Religion
  { id: "js_buddhism", name: "Buddhism", level: "junior_secondary", category: "religion", isCompulsory: true },
  { id: "js_hinduism", name: "Hinduism", level: "junior_secondary", category: "religion", isCompulsory: true },
  { id: "js_islam", name: "Islam", level: "junior_secondary", category: "religion", isCompulsory: true },
  { id: "js_christianity", name: "Christianity", level: "junior_secondary", category: "religion", isCompulsory: true },

  // Practical & Aesthetic
  { id: "js_art", name: "Art", level: "junior_secondary", category: "aesthetic", isCompulsory: false },
  { id: "js_music", name: "Music", level: "junior_secondary", category: "aesthetic", isCompulsory: false },
  { id: "js_dancing", name: "Dancing", level: "junior_secondary", category: "aesthetic", isCompulsory: false },
  { id: "js_drama", name: "Drama & Theatre", level: "junior_secondary", category: "aesthetic", isCompulsory: false },
  { id: "js_home_econ", name: "Home Economics", level: "junior_secondary", category: "practical", isCompulsory: false },
  { id: "js_agriculture", name: "Agriculture", level: "junior_secondary", category: "practical", isCompulsory: false },
  { id: "js_ict", name: "Information & Communication Technology", level: "junior_secondary", category: "practical", isCompulsory: false },

  // ==================== O/L - COMPULSORY ====================
  { id: "ol_sinhala", name: "Sinhala", level: "ol", category: "core", isCompulsory: true },
  { id: "ol_tamil", name: "Tamil", level: "ol", category: "core", isCompulsory: true },
  { id: "ol_english", name: "English", level: "ol", category: "core", isCompulsory: true },
  { id: "ol_mathematics", name: "Mathematics", level: "ol", category: "core", isCompulsory: true },
  { id: "ol_science", name: "Science", level: "ol", category: "core", isCompulsory: true },
  { id: "ol_history", name: "History", level: "ol", category: "core", isCompulsory: true },
  { id: "ol_buddhism", name: "Buddhism", level: "ol", category: "religion", isCompulsory: true },
  { id: "ol_hinduism", name: "Hinduism", level: "ol", category: "religion", isCompulsory: true },
  { id: "ol_islam", name: "Islam", level: "ol", category: "religion", isCompulsory: true },
  { id: "ol_christianity", name: "Christianity", level: "ol", category: "religion", isCompulsory: true },

  // O/L - OPTIONAL (Basket I - Languages & Humanities)
  { id: "ol_sinhala_lit", name: "Sinhala Literature", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_tamil_lit", name: "Tamil Literature", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_english_lit", name: "English Literature", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_second_lang", name: "Second National Language", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_pali", name: "Pali", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_sanskrit", name: "Sanskrit", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_arabic", name: "Arabic", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_french", name: "French", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_japanese", name: "Japanese", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_korean", name: "Korean", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_hindi", name: "Hindi", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_german", name: "German", level: "ol", category: "optional", isCompulsory: false },

  // O/L - OPTIONAL (Basket II - Commerce & Technical)
  { id: "ol_accounting", name: "Accounting & Bookkeeping", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_entrepreneurship", name: "Entrepreneurship Studies", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_business", name: "Business & Communication Studies", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_geography", name: "Geography", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_civics", name: "Civics & Governance", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_health_pe", name: "Health & Physical Education", level: "ol", category: "optional", isCompulsory: false },
  { id: "ol_ict", name: "Information & Communication Technology", level: "ol", category: "optional", isCompulsory: false },

  // O/L - OPTIONAL (Basket III - Arts & Technology)
  { id: "ol_art", name: "Art", level: "ol", category: "aesthetic", isCompulsory: false },
  { id: "ol_oriental_music", name: "Oriental Music", level: "ol", category: "aesthetic", isCompulsory: false },
  { id: "ol_western_music", name: "Western Music", level: "ol", category: "aesthetic", isCompulsory: false },
  { id: "ol_kandyan_dance", name: "Kandyan Dancing", level: "ol", category: "aesthetic", isCompulsory: false },
  { id: "ol_low_country_dance", name: "Low Country Dancing", level: "ol", category: "aesthetic", isCompulsory: false },
  { id: "ol_sabaragamuwa_dance", name: "Sabaragamuwa Dancing", level: "ol", category: "aesthetic", isCompulsory: false },
  { id: "ol_bharatha_dance", name: "Bharatha Dancing", level: "ol", category: "aesthetic", isCompulsory: false },
  { id: "ol_drama_sinhala", name: "Drama & Theatre (Sinhala)", level: "ol", category: "aesthetic", isCompulsory: false },
  { id: "ol_drama_tamil", name: "Drama & Theatre (Tamil)", level: "ol", category: "aesthetic", isCompulsory: false },
  { id: "ol_drama_english", name: "Drama & Theatre (English)", level: "ol", category: "aesthetic", isCompulsory: false },
  { id: "ol_home_econ", name: "Home Economics", level: "ol", category: "practical", isCompulsory: false },
  { id: "ol_agriculture", name: "Agriculture & Food Technology", level: "ol", category: "practical", isCompulsory: false },
  { id: "ol_design_construction", name: "Design & Construction Technology", level: "ol", category: "technology", isCompulsory: false },
  { id: "ol_design_mechanical", name: "Design & Mechanical Technology", level: "ol", category: "technology", isCompulsory: false },
  { id: "ol_electronic", name: "Electronic Technology", level: "ol", category: "technology", isCompulsory: false },

  // ==================== A/L SCIENCE STREAM ====================
  { id: "al_sci_combined_maths", name: "Combined Mathematics", level: "al_science", category: "science", isCompulsory: false, stream: "Physical Science / Bio-Maths" },
  { id: "al_sci_physics", name: "Physics", level: "al_science", category: "science", isCompulsory: false, stream: "Physical Science / Biological Science" },
  { id: "al_sci_chemistry", name: "Chemistry", level: "al_science", category: "science", isCompulsory: false, stream: "Physical Science / Biological Science / Bio-Maths" },
  { id: "al_sci_biology", name: "Biology", level: "al_science", category: "science", isCompulsory: false, stream: "Biological Science / Bio-Maths" },
  { id: "al_sci_ict", name: "Information & Communication Technology", level: "al_science", category: "science", isCompulsory: false },
  { id: "al_sci_agriculture", name: "Agricultural Science", level: "al_science", category: "science", isCompulsory: false },

  // ==================== A/L COMMERCE STREAM ====================
  { id: "al_com_accounting", name: "Accounting", level: "al_commerce", category: "commerce", isCompulsory: false },
  { id: "al_com_business", name: "Business Studies", level: "al_commerce", category: "commerce", isCompulsory: false },
  { id: "al_com_economics", name: "Economics", level: "al_commerce", category: "commerce", isCompulsory: false },
  { id: "al_com_statistics", name: "Business Statistics", level: "al_commerce", category: "commerce", isCompulsory: false },

  // ==================== A/L ARTS STREAM ====================
  // Languages & Literature
  { id: "al_arts_sinhala", name: "Sinhala", level: "al_arts", category: "language", isCompulsory: false },
  { id: "al_arts_tamil", name: "Tamil", level: "al_arts", category: "language", isCompulsory: false },
  { id: "al_arts_english", name: "English", level: "al_arts", category: "language", isCompulsory: false },
  { id: "al_arts_pali", name: "Pali", level: "al_arts", category: "language", isCompulsory: false },
  { id: "al_arts_sanskrit", name: "Sanskrit", level: "al_arts", category: "language", isCompulsory: false },
  { id: "al_arts_arabic", name: "Arabic", level: "al_arts", category: "language", isCompulsory: false },
  { id: "al_arts_french", name: "French", level: "al_arts", category: "language", isCompulsory: false },
  { id: "al_arts_japanese", name: "Japanese", level: "al_arts", category: "language", isCompulsory: false },
  { id: "al_arts_german", name: "German", level: "al_arts", category: "language", isCompulsory: false },
  { id: "al_arts_hindi", name: "Hindi", level: "al_arts", category: "language", isCompulsory: false },
  { id: "al_arts_sinhala_lit", name: "Sinhala Literature", level: "al_arts", category: "language", isCompulsory: false },
  { id: "al_arts_tamil_lit", name: "Tamil Literature", level: "al_arts", category: "language", isCompulsory: false },
  { id: "al_arts_english_lit", name: "English Literature", level: "al_arts", category: "language", isCompulsory: false },

  // Humanities & Social Sciences
  { id: "al_arts_buddhist_civ", name: "Buddhist Civilization", level: "al_arts", category: "humanities", isCompulsory: false },
  { id: "al_arts_hindu_civ", name: "Hindu Civilization", level: "al_arts", category: "humanities", isCompulsory: false },
  { id: "al_arts_islamic_civ", name: "Islamic Civilization", level: "al_arts", category: "humanities", isCompulsory: false },
  { id: "al_arts_christian_civ", name: "Christian Civilization", level: "al_arts", category: "humanities", isCompulsory: false },
  { id: "al_arts_greek_roman", name: "Greek & Roman Civilization", level: "al_arts", category: "humanities", isCompulsory: false },
  { id: "al_arts_history", name: "History", level: "al_arts", category: "humanities", isCompulsory: false },
  { id: "al_arts_geography", name: "Geography", level: "al_arts", category: "humanities", isCompulsory: false },
  { id: "al_arts_political", name: "Political Science", level: "al_arts", category: "humanities", isCompulsory: false },
  { id: "al_arts_economics", name: "Economics", level: "al_arts", category: "humanities", isCompulsory: false },
  { id: "al_arts_logic", name: "Logic & Scientific Method", level: "al_arts", category: "humanities", isCompulsory: false },
  { id: "al_arts_home_econ", name: "Home Economics", level: "al_arts", category: "humanities", isCompulsory: false },
  { id: "al_arts_communication", name: "Communication Studies", level: "al_arts", category: "humanities", isCompulsory: false },

  // Fine Arts
  { id: "al_arts_art", name: "Art (Painting / Sculpture)", level: "al_arts", category: "aesthetic", isCompulsory: false },
  { id: "al_arts_oriental_music", name: "Oriental Music", level: "al_arts", category: "aesthetic", isCompulsory: false },
  { id: "al_arts_western_music", name: "Western Music", level: "al_arts", category: "aesthetic", isCompulsory: false },
  { id: "al_arts_kandyan_dance", name: "Kandyan Dancing", level: "al_arts", category: "aesthetic", isCompulsory: false },
  { id: "al_arts_low_country_dance", name: "Low Country Dancing", level: "al_arts", category: "aesthetic", isCompulsory: false },
  { id: "al_arts_sabaragamuwa_dance", name: "Sabaragamuwa Dancing", level: "al_arts", category: "aesthetic", isCompulsory: false },
  { id: "al_arts_bharatha_dance", name: "Bharatha Dancing", level: "al_arts", category: "aesthetic", isCompulsory: false },
  { id: "al_arts_drama_sinhala", name: "Drama & Theatre (Sinhala)", level: "al_arts", category: "aesthetic", isCompulsory: false },
  { id: "al_arts_drama_tamil", name: "Drama & Theatre (Tamil)", level: "al_arts", category: "aesthetic", isCompulsory: false },
  { id: "al_arts_drama_english", name: "Drama & Theatre (English)", level: "al_arts", category: "aesthetic", isCompulsory: false },

  // ==================== A/L TECHNOLOGY STREAM ====================
  { id: "al_tech_engineering", name: "Engineering Technology", level: "al_technology", category: "technology", isCompulsory: false, stream: "Engineering Technology" },
  { id: "al_tech_biosystems", name: "Bio-Systems Technology", level: "al_technology", category: "technology", isCompulsory: false, stream: "Bio-Systems Technology" },
  { id: "al_tech_science", name: "Science for Technology", level: "al_technology", category: "technology", isCompulsory: false, stream: "All Technology" },
  { id: "al_tech_ict", name: "Information & Communication Technology", level: "al_technology", category: "technology", isCompulsory: false, stream: "ICT" },
  { id: "al_tech_agriculture", name: "Agriculture", level: "al_technology", category: "technology", isCompulsory: false, stream: "Bio-Systems Technology" },

  // ==================== GENERAL (All A/L Streams) ====================
  { id: "al_general_english", name: "General English", level: "al_science", category: "core", isCompulsory: true },
  { id: "al_general_git", name: "General Information Technology (GIT)", level: "al_science", category: "core", isCompulsory: true },
];

export function getSubjectsByLevel(level: EducationLevel): SubjectDefinition[] {
  return sriLankanSubjects.filter((s) => s.level === level);
}

export function getSubjectsByCategory(
  level: EducationLevel,
  category: SubjectCategory
): SubjectDefinition[] {
  return sriLankanSubjects.filter(
    (s) => s.level === level && s.category === category
  );
}

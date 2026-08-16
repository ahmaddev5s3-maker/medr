// Disease to Medical Specialty Mapping
// This file maps chronic diseases to the appropriate medical specialties for doctor recommendations

export interface DiseaseSpecialtyMapping {
  disease: string;
  diseaseNameAr: string;
  specialties: string[];
  specialtyNamesAr: string[];
}

export const diseaseSpecialtyMap: DiseaseSpecialtyMapping[] = [
  {
    disease: "diabetes",
    diseaseNameAr: "السكري",
    specialties: ["endocrinology", "general_medicine", "family_medicine"],
    specialtyNamesAr: ["الغدد الصماء", "الطب الباطني العام", "طب الأسرة"]
  },
  {
    disease: "hypertension",
    diseaseNameAr: "ضغط الدم المرتفع",
    specialties: ["cardiology", "general_medicine", "family_medicine", "nephrology"],
    specialtyNamesAr: ["أمراض القلب", "الطب الباطني العام", "طب الأسرة", "الكلى"]
  },
  {
    disease: "heart_disease",
    diseaseNameAr: "أمراض القلب",
    specialties: ["cardiology", "cardiac_surgery", "general_medicine"],
    specialtyNamesAr: ["أمراض القلب", "جراحة القلب", "الطب الباطني العام"]
  },
  {
    disease: "asthma",
    diseaseNameAr: "الربو",
    specialties: ["pulmonology", "general_medicine", "allergy", "pediatrics"],
    specialtyNamesAr: ["الصدرية", "الطب الباطني العام", "الحساسية", "طب الأطفال"]
  },
  {
    disease: "arthritis",
    diseaseNameAr: "التهاب المفاصل",
    specialties: ["rheumatology", "orthopedics", "general_medicine"],
    specialtyNamesAr: ["الروماتيزم", "العظام", "الطب الباطني العام"]
  },
  {
    disease: "kidney_disease",
    diseaseNameAr: "أمراض الكلى",
    specialties: ["nephrology", "general_medicine", "urology"],
    specialtyNamesAr: ["الكلى", "الطب الباطني العام", "المسالك البولية"]
  },
  {
    disease: "liver_disease",
    diseaseNameAr: "أمراض الكبد",
    specialties: ["gastroenterology", "general_medicine", "hepatology"],
    specialtyNamesAr: ["الجهاز الهضمي", "الطب الباطني العام", "أمراض الكبد"]
  },
  {
    disease: "thyroid_disorder",
    diseaseNameAr: "اضطرابات الغدة الدرقية",
    specialties: ["endocrinology", "general_medicine"],
    specialtyNamesAr: ["الغدد الصماء", "الطب الباطني العام"]
  },
  {
    disease: "cancer",
    diseaseNameAr: "السرطان",
    specialties: ["oncology", "hematology", "general_surgery", "radiology"],
    specialtyNamesAr: ["الأورام", "أمراض الدم", "الجراحة العامة", "الأشعة"]
  },
  {
    disease: "copd",
    diseaseNameAr: "الانسداد الرئوي المزمن (COPD)",
    specialties: ["pulmonology", "general_medicine", "critical_care"],
    specialtyNamesAr: ["الصدرية", "الطب الباطني العام", "العناية المركزة"]
  },
  {
    disease: "depression",
    diseaseNameAr: "الاكتئاب",
    specialties: ["psychiatry", "general_medicine", "family_medicine"],
    specialtyNamesAr: ["الطب النفسي", "الطب الباطني العام", "طب الأسرة"]
  },
  {
    disease: "anxiety",
    diseaseNameAr: "القلق",
    specialties: ["psychiatry", "general_medicine", "family_medicine"],
    specialtyNamesAr: ["الطب النفسي", "الطب الباطني العام", "طب الأسرة"]
  },
  {
    disease: "epilepsy",
    diseaseNameAr: "الصرع",
    specialties: ["neurology", "general_medicine", "pediatrics"],
    specialtyNamesAr: ["أمراض الأعصاب", "الطب الباطني العام", "طب الأطفال"]
  },
  {
    disease: "stroke",
    diseaseNameAr: "الجلطة",
    specialties: ["neurology", "neurosurgery", "general_medicine", "cardiology"],
    specialtyNamesAr: ["أمراض الأعصاب", "جراحة الأعصاب", "الطب الباطني العام", "أمراض القلب"]
  },
  {
    disease: "psoriasis",
    diseaseNameAr: "الصدفية",
    specialties: ["dermatology", "general_medicine"],
    specialtyNamesAr: ["الجلدية", "الطب الباطني العام"]
  },
  {
    disease: "eczema",
    diseaseNameAr: "الأكزيما",
    specialties: ["dermatology", "general_medicine"],
    specialtyNamesAr: ["الجلدية", "الطب الباطني العام"]
  },
  {
    disease: "vitiligo",
    diseaseNameAr: "البهاق",
    specialties: ["dermatology", "general_medicine"],
    specialtyNamesAr: ["الجلدية", "الطب الباطني العام"]
  },
  {
    disease: "acne",
    diseaseNameAr: "حب الشباب",
    specialties: ["dermatology", "general_medicine"],
    specialtyNamesAr: ["الجلدية", "الطب الباطني العام"]
  },
  {
    disease: "none",
    diseaseNameAr: "لا يوجد",
    specialties: ["general_medicine", "family_medicine"],
    specialtyNamesAr: ["الطب الباطني العام", "طب الأسرة"]
  },
  {
    disease: "other",
    diseaseNameAr: "أخرى",
    specialties: ["general_medicine", "family_medicine", "internal_medicine"],
    specialtyNamesAr: ["الطب الباطني العام", "طب الأسرة", "الطب الباطني"]
  }
];

// Helper function to get specialties for a given disease
export const getSpecialtiesForDisease = (disease: string): string[] => {
  const mapping = diseaseSpecialtyMap.find(m => m.disease === disease);
  return mapping?.specialties || ["general_medicine"];
};

// Helper function to get Arabic specialty names for a given disease
export const getSpecialtyNamesArForDisease = (disease: string): string[] => {
  const mapping = diseaseSpecialtyMap.find(m => m.disease === disease);
  return mapping?.specialtyNamesAr || ["الطب الباطني العام"];
};

// Helper function to check if a doctor's specialty matches a patient's disease
export const isDoctorMatchForDisease = (doctorSpecialization: string, patientDisease: string): boolean => {
  const relevantSpecialties = getSpecialtiesForDisease(patientDisease);
  return relevantSpecialties.includes(doctorSpecialization);
};

// Helper function to get Arabic disease name
export const getDiseaseNameAr = (disease: string): string => {
  const mapping = diseaseSpecialtyMap.find(m => m.disease === disease);
  return mapping?.diseaseNameAr || disease;
};

// Specialization to Arabic name mapping
export const specializationArMap: { [key: string]: string } = {
  "cardiology": "أمراض القلب",
  "cardiac_surgery": "جراحة القلب",
  "general_medicine": "الطب الباطني العام",
  "family_medicine": "طب الأسرة",
  "internal_medicine": "الطب الباطني",
  "endocrinology": "الغدد الصماء",
  "nephrology": "الكلى",
  "pulmonology": "الصدرية",
  "allergy": "الحساسية",
  "pediatrics": "طب الأطفال",
  "rheumatology": "الروماتيزم",
  "orthopedics": "العظام",
  "gastroenterology": "الجهاز الهضمي",
  "hepatology": "أمراض الكبد",
  "oncology": "الأورام",
  "hematology": "أمراض الدم",
  "general_surgery": "الجراحة العامة",
  "radiology": "الأشعة",
  "critical_care": "العناية المركزة",
  "psychiatry": "الطب النفسي",
  "neurology": "أمراض الأعصاب",
  "neurosurgery": "جراحة الأعصاب",
  "urology": "المسالك البولية",
  "dermatology": "الجلدية",
  "ophthalmology": "العيون",
  "otorhinolaryngology": "الأذن والأنف والحنجرة",
  "obstetrics_gynecology": "أمراض النساء والتوليد",
  "plastic_surgery": "جراحة التجميل",
  "anesthesiology": "التخدير",
  "pathology": "علم الأمراض",
  "emergency_medicine": "طب الطوارئ",
  "infectious_disease": "الأمراض المعدية",
  "immunology": "علم المناعة",
  "genetics": "علم الوراثة",
  "forensic_medicine": "الطب الشرعي",
  "sports_medicine": "طب الرياضة",
  "occupational_medicine": "طب المهنة",
  "public_health": "الصحة العامة",
  "preventive_medicine": "الطب الوقائي",
  "general": "طبيب عام",
  "none": "غير محدد",
  "": "غير محدد",
  null: "غير محدد",
  undefined: "غير محدد"
};

// Helper function to get Arabic specialization name
export const getSpecializationAr = (specialization: string): string => {
  return specializationArMap[specialization] || specialization || "غير محدد";
};



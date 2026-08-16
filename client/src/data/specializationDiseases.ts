// Mapping of doctor specializations to the diseases they can treat
export const specializationDiseases: Record<string, { value: string; label: string }[]> = {
  "أمراض القلب": [
    { value: "diabetes", label: "السكري" },
    { value: "hypertension", label: "ضغط الدم المرتفع" },
    { value: "heart_disease", label: "أمراض القلب" },
    { value: "heart_failure", label: "قصور القلب" },
    { value: "arrhythmia", label: "اضطراب النبض" },
    { value: "coronary_artery_disease", label: "تصلب الشرايين" },
    { value: "angina", label: "الذبحة الصدرية" },
    { value: "myocardial_infarction", label: "احتشاء عضلة القلب" }
  ],
  "الغدد الصماء": [
    { value: "diabetes", label: "السكري" },
    { value: "thyroid_disorder", label: "اضطرابات الغدة الدرقية" },
    { value: "hypothyroidism", label: "قصور الغدة الدرقية" },
    { value: "hyperthyroidism", label: "فرط نشاط الغدة الدرقية" },
    { value: "obesity", label: "السمنة" },
    { value: "metabolic_syndrome", label: "متلازمة التمثيل الغذائي" }
  ],
  "الجهاز الهضمي": [
    { value: "liver_disease", label: "أمراض الكبد" },
    { value: "hepatitis", label: "التهاب الكبد" },
    { value: "hepatitis_b", label: "التهاب الكبد ب" },
    { value: "hepatitis_c", label: "التهاب الكبد ج" },
    { value: "cirrhosis", label: "تليف الكبد" },
    { value: "ibs", label: "متلازمة القولون العصبي" },
    { value: "crohns", label: "مرض كرون" },
    { value: "ulcerative_colitis", label: "التهاب القولون التقرحي" },
    { value: "gerd", label: "ارتجاع المريء" },
    { value: "gastritis", label: "التهاب المعدة" },
    { value: "peptic_ulcer", label: "قرحة المعدة" }
  ],
  "الجهاز التنفسي": [
    { value: "asthma", label: "الربو" },
    { value: "copd", label: "الانسداد الرئوي المزمن (COPD)" },
    { value: "pulmonary_fibrosis", label: "تليف الرئة" },
    { value: "sleep_apnea", label: "توقف التنفس أثناء النوم" }
  ],
  "الأعصاب": [
    { value: "epilepsy", label: "الصرع" },
    { value: "stroke", label: "الجلطة الدماغية" },
    { value: "migraine", label: "الصداع النصفي" },
    { value: "parkinsons", label: "مرض باركنسون" },
    { value: "multiple_sclerosis", label: "التصلب المتعدد" },
    { value: "alzheimers", label: "مرض الزهايمر" }
  ],
  "الجراحة العامة": [
    { value: "appendicitis", label: "التهاب الزائدة الدودية" },
    { value: "hernia", label: "الفتق" },
    { value: "gallstones", label: "حصوات المرارة" }
  ],
  "طب الأطفال": [
    { value: "asthma", label: "الربو" },
    { value: "diabetes", label: "السكري" },
    { value: "epilepsy", label: "الصرع" }
  ],
  "النساء والتوليد": [
    { value: "pcos", label: "متلازمة تكيس المبايض" },
    { value: "endometriosis", label: "التهاب بطانة الرحم" },
    { value: "fibroids", label: "الأورام الليفية الرحمية" },
    { value: "menopause", label: "سن اليأس" }
  ],
  "العظام": [
    { value: "osteoporosis", label: "هشاشة العظام" },
    { value: "scoliosis", label: "الجنف" },
    { value: "herniated_disc", label: "انزلاق غضروفي" },
    { value: "arthritis", label: "التهاب المفاصل" },
    { value: "rheumatoid_arthritis", label: "التهاب المفاصل الروماتويدي" },
    { value: "osteoarthritis", label: "خشونة المفاصل" },
    { value: "lupus", label: "الذئبة الحمامية" },
    { value: "gout", label: "النقرس" },
    { value: "fibromyalgia", label: "الألم العضلي الليفي" }
  ],
  "الجلدية": [
    { value: "psoriasis", label: "الصدفية" },
    { value: "eczema", label: "الأكزيما" },
    { value: "vitiligo", label: "البهاق" },
    { value: "acne", label: "حب الشباب" }
  ],
  "العيون": [
    { value: "glaucoma", label: "الجلوكوما" },
    { value: "cataract", label: "إعتام عدسة العين" },
    { value: "diabetic_retinopathy", label: "اعتلال الشبكية السكري" },
    { value: "macular_degeneration", label: "تنكس البقعة الصفراء" }
  ],
  "الأذن والأنف والحنجرة": [
    { value: "sinusitis", label: "التهاب الجيوب الأنفية" },
    { value: "allergic_rhinitis", label: "التهاب الأنف التحسسي" },
    { value: "tonsillitis", label: "التهاب اللوزتين" },
    { value: "vertigo", label: "الدوخة" }
  ],
  "الطب النفسي": [
    { value: "depression", label: "الاكتئاب" },
    { value: "anxiety", label: "القلق" },
    { value: "bipolar_disorder", label: "اضطراب ثنائي القطب" },
    { value: "schizophrenia", label: "الفصام" },
    { value: "ocd", label: "الوسواس القهري" }
  ],
  "الكلى": [
    { value: "kidney_disease", label: "أمراض الكلى" },
    { value: "chronic_kidney_disease", label: "الفشل الكلوي المزمن" },
    { value: "kidney_stones", label: "حصوات الكلى" },
    { value: "nephrotic_syndrome", label: "متلازمة النفروز" }
  ],
  "الأورام": [
    { value: "cancer", label: "السرطان" },
    { value: "breast_cancer", label: "سرطان الثدي" },
    { value: "lung_cancer", label: "سرطان الرئة" },
    { value: "colon_cancer", label: "سرطان القولون" },
    { value: "prostate_cancer", label: "سرطان البروستاتا" },
    { value: "leukemia", label: "سرطان الدم" }
  ],
  "الطب الباطني": [
    { value: "diabetes", label: "السكري" },
    { value: "hypertension", label: "ضغط الدم المرتفع" },
    { value: "heart_disease", label: "أمراض القلب" },
    { value: "asthma", label: "الربو" },
    { value: "arthritis", label: "التهاب المفاصل" },
    { value: "kidney_disease", label: "أمراض الكلى" },
    { value: "liver_disease", label: "أمراض الكبد" },
    { value: "thyroid_disorder", label: "اضطرابات الغدة الدرقية" }
  ],
  "الطب العام": [
    { value: "diabetes", label: "السكري" },
    { value: "hypertension", label: "ضغط الدم المرتفع" },
    { value: "heart_disease", label: "أمراض القلب" },
    { value: "asthma", label: "الربو" },
    { value: "arthritis", label: "التهاب المفاصل" },
    { value: "depression", label: "الاكتئاب" },
    { value: "anxiety", label: "القلق" },
    { value: "anemia", label: "فقر الدم" }
  ]
};

// Helper function to get diseases for a specialization
export const getDiseasesForSpecialization = (specialization: string) => {
  return specializationDiseases[specialization] || [];
};

// Helper function to get specializations that can treat a specific disease
export const getSpecializationsForDisease = (diseaseValue: string) => {
  const specializations: string[] = [];
  for (const [specialization, diseases] of Object.entries(specializationDiseases)) {
    if (diseases.some(d => d.value === diseaseValue)) {
      specializations.push(specialization);
    }
  }
  return specializations;
};

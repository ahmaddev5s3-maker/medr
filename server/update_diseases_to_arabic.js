const { dbAsync } = require('./config/database-existing');

async function updateDiseasesToArabic() {
  try {
    console.log('Updating disease values to Arabic...');

    // Update disease values to match Arabic labels
    const updates = [
      // Cardiology
      ['diabetes', 'السكري'],
      ['hypertension', 'ضغط الدم المرتفع'],
      ['heart_disease', 'أمراض القلب'],
      ['heart_failure', 'قصور القلب'],
      ['arrhythmia', 'اضطراب النبض'],
      ['coronary_artery_disease', 'تصلب الشرايين'],
      ['angina', 'الذبحة الصدرية'],
      ['myocardial_infarction', 'احتشاء عضلة القلب'],
      // Endocrinology
      ['thyroid_disorder', 'اضطرابات الغدة الدرقية'],
      ['hypothyroidism', 'قصور الغدة الدرقية'],
      ['hyperthyroidism', 'فرط نشاط الغدة الدرقية'],
      ['obesity', 'السمنة'],
      ['metabolic_syndrome', 'متلازمة التمثيل الغذائي'],
      // Gastroenterology
      ['liver_disease', 'أمراض الكبد'],
      ['hepatitis', 'التهاب الكبد'],
      ['hepatitis_b', 'التهاب الكبد ب'],
      ['hepatitis_c', 'التهاب الكبد ج'],
      ['cirrhosis', 'تليف الكبد'],
      ['ibs', 'متلازمة القولون العصبي'],
      ['crohns', 'مرض كرون'],
      ['ulcerative_colitis', 'التهاب القولون التقرحي'],
      ['gerd', 'ارتجاع المريء'],
      ['gastritis', 'التهاب المعدة'],
      ['peptic_ulcer', 'قرحة المعدة'],
      // Respiratory
      ['asthma', 'الربو'],
      ['copd', 'الانسداد الرئوي المزمن (COPD)'],
      ['pulmonary_fibrosis', 'تليف الرئة'],
      ['sleep_apnea', 'توقف التنفس أثناء النوم'],
      // Neurology
      ['epilepsy', 'الصرع'],
      ['stroke', 'الجلطة الدماغية'],
      ['migraine', 'الصداع النصفي'],
      ['parkinsons', 'مرض باركنسون'],
      ['multiple_sclerosis', 'التصلب المتعدد'],
      ['alzheimers', 'مرض الزهايمر'],
      // General Surgery
      ['appendicitis', 'التهاب الزائدة الدودية'],
      ['hernia', 'الفتق'],
      ['gallstones', 'حصوات المرارة'],
      // Gynecology
      ['pcos', 'متلازمة تكيس المبايض'],
      ['endometriosis', 'التهاب بطانة الرحم'],
      ['fibroids', 'الأورام الليفية الرحمية'],
      ['menopause', 'سن اليأس'],
      // Orthopedics
      ['osteoporosis', 'هشاشة العظام'],
      ['scoliosis', 'الجنف'],
      ['herniated_disc', 'انزلاق غضروفي'],
      ['arthritis', 'التهاب المفاصل'],
      ['rheumatoid_arthritis', 'التهاب المفاصل الروماتويدي'],
      ['osteoarthritis', 'خشونة المفاصل'],
      ['lupus', 'الذئبة الحمامية'],
      ['gout', 'النقرس'],
      ['fibromyalgia', 'الألم العضلي الليفي'],
      // Dermatology
      ['psoriasis', 'الصدفية'],
      ['eczema', 'الأكزيما'],
      ['vitiligo', 'البهاق'],
      ['acne', 'حب الشباب'],
      // Ophthalmology
      ['glaucoma', 'الجلوكوما'],
      ['cataract', 'إعتام عدسة العين'],
      ['diabetic_retinopathy', 'اعتلال الشبكية السكري'],
      ['macular_degeneration', 'تنكس البقعة الصفراء'],
      // ENT
      ['sinusitis', 'التهاب الجيوب الأنفية'],
      ['allergic_rhinitis', 'التهاب الأنف التحسسي'],
      ['tonsillitis', 'التهاب اللوزتين'],
      ['vertigo', 'الدوخة'],
      // Psychiatry
      ['depression', 'الاكتئاب'],
      ['anxiety', 'القلق'],
      ['bipolar_disorder', 'اضطراب ثنائي القطب'],
      ['schizophrenia', 'الفصام'],
      ['ocd', 'الوسواس القهري'],
      // Nephrology
      ['kidney_disease', 'أمراض الكلى'],
      ['chronic_kidney_disease', 'الفشل الكلوي المزمن'],
      ['kidney_stones', 'حصوات الكلى'],
      ['nephrotic_syndrome', 'متلازمة النفروز'],
      // Oncology
      ['cancer', 'السرطان'],
      ['breast_cancer', 'سرطان الثدي'],
      ['lung_cancer', 'سرطان الرئة'],
      ['colon_cancer', 'سرطان القولون'],
      ['prostate_cancer', 'سرطان البروستاتا'],
      ['leukemia', 'سرطان الدم'],
      // Hematology
      ['anemia', 'فقر الدم'],
      ['sickle_cell', 'فقر الدم المنجلي'],
      ['thalassemia', 'الثلاسيميا'],
      ['hemophilia', 'الناعور'],
      // Infectious
      ['hiv', 'فيروس نقص المناعة'],
      ['tuberculosis', 'السل'],
      // Other
      ['autoimmune_disease', 'أمراض المناعة الذاتية'],
      ['cystic_fibrosis', 'التليف الكيسي'],
    ];

    let updateCount = 0;
    for (const [oldValue, newValue] of updates) {
      try {
        const result = await dbAsync.run(
          'UPDATE specialization_diseases SET disease_value = ? WHERE disease_value = ?',
          [newValue, oldValue]
        );
        if (result.changes > 0) {
          console.log(`✓ Updated "${oldValue}" -> "${newValue}" (${result.changes} records)`);
          updateCount++;
        }
      } catch (error) {
        console.error(`Error updating ${oldValue}:`, error.message);
      }
    }

    console.log(`\n✓ Updated ${updateCount} disease values to Arabic`);

    // Verify the updates
    const currentDiseases = await dbAsync.query(`
      SELECT DISTINCT disease_value, disease_label
      FROM specialization_diseases
      ORDER BY disease_label
    `);

    console.log('\nCurrent disease values in database:');
    currentDiseases.forEach(d => {
      console.log(`  - ${d.disease_value}: ${d.disease_label}`);
    });

    console.log('\n✓ Disease update completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error updating diseases:', error);
    process.exit(1);
  }
}

updateDiseasesToArabic();
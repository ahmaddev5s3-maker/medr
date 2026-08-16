const { dbAsync } = require('./config/database-existing');

async function setupSpecializationDiseases() {
  try {
    console.log('Creating specialization_diseases table...');

    // Create table
    await dbAsync.run(`
      CREATE TABLE IF NOT EXISTS specialization_diseases (
        id INT AUTO_INCREMENT PRIMARY KEY,
        specialization VARCHAR(100) NOT NULL,
        disease_value VARCHAR(100) NOT NULL,
        disease_label VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_specialization_disease (specialization, disease_value)
      )
    `);
    console.log('Table created successfully');

    // Create index (ignore if already exists)
    try {
      await dbAsync.run(`
        CREATE INDEX idx_specialization_diseases_specialization
        ON specialization_diseases (specialization)
      `);
      console.log('Index created successfully');
    } catch (error) {
      if (error.code === 'ER_DUP_KEYNAME') {
        console.log('Index already exists, skipping...');
      } else {
        throw error;
      }
    }

    // Insert default data
    const diseases = [
      // Cardiology
      ['أمراض القلب', 'diabetes', 'السكري'],
      ['أمراض القلب', 'hypertension', 'ضغط الدم المرتفع'],
      ['أمراض القلب', 'heart_disease', 'أمراض القلب'],
      ['أمراض القلب', 'heart_failure', 'قصور القلب'],
      ['أمراض القلب', 'arrhythmia', 'اضطراب النبض'],
      ['أمراض القلب', 'coronary_artery_disease', 'تصلب الشرايين'],
      ['أمراض القلب', 'angina', 'الذبحة الصدرية'],
      ['أمراض القلب', 'myocardial_infarction', 'احتشاء عضلة القلب'],
      // Endocrinology
      ['الغدد الصماء', 'diabetes', 'السكري'],
      ['الغدد الصماء', 'thyroid_disorder', 'اضطرابات الغدة الدرقية'],
      ['الغدد الصماء', 'hypothyroidism', 'قصور الغدة الدرقية'],
      ['الغدد الصماء', 'hyperthyroidism', 'فرط نشاط الغدة الدرقية'],
      ['الغدد الصماء', 'obesity', 'السمنة'],
      ['الغدد الصماء', 'metabolic_syndrome', 'متلازمة التمثيل الغذائي'],
      // Gastroenterology
      ['الجهاز الهضمي', 'liver_disease', 'أمراض الكبد'],
      ['الجهاز الهضمي', 'hepatitis', 'التهاب الكبد'],
      ['الجهاز الهضمي', 'hepatitis_b', 'التهاب الكبد ب'],
      ['الجهاز الهضمي', 'hepatitis_c', 'التهاب الكبد ج'],
      ['الجهاز الهضمي', 'cirrhosis', 'تليف الكبد'],
      ['الجهاز الهضمي', 'ibs', 'متلازمة القولون العصبي'],
      ['الجهاز الهضمي', 'crohns', 'مرض كرون'],
      ['الجهاز الهضمي', 'ulcerative_colitis', 'التهاب القولون التقرحي'],
      ['الجهاز الهضمي', 'gerd', 'ارتجاع المريء'],
      ['الجهاز الهضمي', 'gastritis', 'التهاب المعدة'],
      ['الجهاز الهضمي', 'peptic_ulcer', 'قرحة المعدة'],
      // Respiratory
      ['الجهاز التنفسي', 'asthma', 'الربو'],
      ['الجهاز التنفسي', 'copd', 'الانسداد الرئوي المزمن (COPD)'],
      ['الجهاز التنفسي', 'pulmonary_fibrosis', 'تليف الرئة'],
      ['الجهاز التنفسي', 'sleep_apnea', 'توقف التنفس أثناء النوم'],
      // Neurology
      ['الأعصاب', 'epilepsy', 'الصرع'],
      ['الأعصاب', 'stroke', 'الجلطة الدماغية'],
      ['الأعصاب', 'migraine', 'الصداع النصفي'],
      ['الأعصاب', 'parkinsons', 'مرض باركنسون'],
      ['الأعصاب', 'multiple_sclerosis', 'التصلب المتعدد'],
      ['الأعصاب', 'alzheimers', 'مرض الزهايمر'],
      // General Surgery
      ['الجراحة العامة', 'appendicitis', 'التهاب الزائدة الدودية'],
      ['الجراحة العامة', 'hernia', 'الفتق'],
      ['الجراحة العامة', 'gallstones', 'حصوات المرارة'],
      // Pediatrics
      ['طب الأطفال', 'asthma', 'الربو'],
      ['طب الأطفال', 'diabetes', 'السكري'],
      ['طب الأطفال', 'epilepsy', 'الصرع'],
      // Gynecology
      ['النساء والتوليد', 'pcos', 'متلازمة تكيس المبايض'],
      ['النساء والتوليد', 'endometriosis', 'التهاب بطانة الرحم'],
      ['النساء والتوليد', 'fibroids', 'الأورام الليفية الرحمية'],
      ['النساء والتوليد', 'menopause', 'سن اليأس'],
      // Orthopedics
      ['العظام', 'osteoporosis', 'هشاشة العظام'],
      ['العظام', 'scoliosis', 'الجنف'],
      ['العظام', 'herniated_disc', 'انزلاق غضروفي'],
      ['العظام', 'arthritis', 'التهاب المفاصل'],
      ['العظام', 'rheumatoid_arthritis', 'التهاب المفاصل الروماتويدي'],
      ['العظام', 'osteoarthritis', 'خشونة المفاصل'],
      ['العظام', 'lupus', 'الذئبة الحمامية'],
      ['العظام', 'gout', 'النقرس'],
      ['العظام', 'fibromyalgia', 'الألم العضلي الليفي'],
      // Dermatology
      ['الجلدية', 'psoriasis', 'الصدفية'],
      ['الجلدية', 'eczema', 'الأكزيما'],
      ['الجلدية', 'vitiligo', 'البهاق'],
      ['الجلدية', 'acne', 'حب الشباب'],
      // Ophthalmology
      ['العيون', 'glaucoma', 'الجلوكوما'],
      ['العيون', 'cataract', 'إعتام عدسة العين'],
      ['العيون', 'diabetic_retinopathy', 'اعتلال الشبكية السكري'],
      ['العيون', 'macular_degeneration', 'تنكس البقعة الصفراء'],
      // ENT
      ['الأذن والأنف والحنجرة', 'sinusitis', 'التهاب الجيوب الأنفية'],
      ['الأذن والأنف والحنجرة', 'allergic_rhinitis', 'التهاب الأنف التحسسي'],
      ['الأذن والأنف والحنجرة', 'tonsillitis', 'التهاب اللوزتين'],
      ['الأذن والأنف والحنجرة', 'vertigo', 'الدوخة'],
      // Psychiatry
      ['الطب النفسي', 'depression', 'الاكتئاب'],
      ['الطب النفسي', 'anxiety', 'القلق'],
      ['الطب النفسي', 'bipolar_disorder', 'اضطراب ثنائي القطب'],
      ['الطب النفسي', 'schizophrenia', 'الفصام'],
      ['الطب النفسي', 'ocd', 'الوسواس القهري'],
      // Nephrology
      ['الكلى', 'kidney_disease', 'أمراض الكلى'],
      ['الكلى', 'chronic_kidney_disease', 'الفشل الكلوي المزمن'],
      ['الكلى', 'kidney_stones', 'حصوات الكلى'],
      ['الكلى', 'nephrotic_syndrome', 'متلازمة النفروز'],
      // Oncology
      ['الأورام', 'cancer', 'السرطان'],
      ['الأورام', 'breast_cancer', 'سرطان الثدي'],
      ['الأورام', 'lung_cancer', 'سرطان الرئة'],
      ['الأورام', 'colon_cancer', 'سرطان القولون'],
      ['الأورام', 'prostate_cancer', 'سرطان البروستاتا'],
      ['الأورام', 'leukemia', 'سرطان الدم'],
      // Internal Medicine
      ['الطب الباطني', 'diabetes', 'السكري'],
      ['الطب الباطني', 'hypertension', 'ضغط الدم المرتفع'],
      ['الطب الباطني', 'heart_disease', 'أمراض القلب'],
      ['الطب الباطني', 'asthma', 'الربو'],
      ['الطب الباطني', 'arthritis', 'التهاب المفاصل'],
      ['الطب الباطني', 'kidney_disease', 'أمراض الكلى'],
      ['الطب الباطني', 'liver_disease', 'أمراض الكبد'],
      ['الطب الباطني', 'thyroid_disorder', 'اضطرابات الغدة الدرقية'],
      // General Medicine
      ['الطب العام', 'diabetes', 'السكري'],
      ['الطب العام', 'hypertension', 'ضغط الدم المرتفع'],
      ['الطب العام', 'heart_disease', 'أمراض القلب'],
      ['الطب العام', 'asthma', 'الربو'],
      ['الطب العام', 'arthritis', 'التهاب المفاصل'],
      ['الطب العام', 'depression', 'الاكتئاب'],
      ['الطب العام', 'anxiety', 'القلق'],
      ['الطب العام', 'anemia', 'فقر الدم']
    ];

    console.log('Inserting default disease associations...');
    for (const [specialization, disease_value, disease_label] of diseases) {
      try {
        await dbAsync.run(
          'INSERT IGNORE INTO specialization_diseases (specialization, disease_value, disease_label) VALUES (?, ?, ?)',
          [specialization, disease_value, disease_label]
        );
      } catch (error) {
        if (error.code !== 'ER_DUP_ENTRY') {
          console.error(`Error inserting ${specialization} - ${disease_label}:`, error.message);
        }
      }
    }

    console.log('Default disease associations inserted successfully');

    // Verify the data
    const count = await dbAsync.get('SELECT COUNT(*) as count FROM specialization_diseases');
    console.log(`Total disease associations in database: ${count.count}`);

    console.log('Setup completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error setting up specialization_diseases:', error);
    process.exit(1);
  }
}

setupSpecializationDiseases();

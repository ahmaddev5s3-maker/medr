// Validation utilities for MedTrack system

/**
 * Email validation using regex
 * @param {string} email - Email to validate
 * @returns {object} - { isValid: boolean, error: string, errorAr: string }
 */
const validateEmail = (email) => {
  if (!email) {
    return { 
      isValid: false, 
      error: 'Email is required',
      errorAr: 'البريد الإلكتروني مطلوب'
    };
  }

  // Email regex pattern - allows common email domains
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/i;
  
  if (!emailRegex.test(email)) {
    return { 
      isValid: false, 
      error: 'Email must be a valid email address',
      errorAr: 'البريد الإلكتروني يجب أن يكون عنواناً صالحاً'
    };
  }

  if (email.length > 100) {
    return { 
      isValid: false, 
      error: 'Email must be less than 100 characters',
      errorAr: 'البريد الإلكتروني يجب أن يكون أقل من 100 حرف'
    };
  }

  return { isValid: true, error: null, errorAr: null };
};

/**
 * Password strength validation
 * @param {string} password - Password to validate
 * @returns {object} - { isValid: boolean, error: string, errorAr: string }
 */
const validatePassword = (password) => {
  if (!password) {
    return { 
      isValid: false, 
      error: 'Password is required',
      errorAr: 'كلمة المرور مطلوبة'
    };
  }

  if (password.length < 8) {
    return { 
      isValid: false, 
      error: 'Password must be at least 8 characters long',
      errorAr: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل'
    };
  }

  if (password.length > 128) {
    return { 
      isValid: false, 
      error: 'Password must be less than 128 characters',
      errorAr: 'كلمة المرور يجب أن تكون أقل من 128 حرف'
    };
  }

  // Check for at least one uppercase letter
  if (!/[A-Z]/.test(password)) {
    return { 
      isValid: false, 
      error: 'Password must contain at least one uppercase letter',
      errorAr: 'كلمة المرور يجب أن تحتوي على حرف كبير واحد على الأقل'
    };
  }

  // Check for at least one lowercase letter
  if (!/[a-z]/.test(password)) {
    return { 
      isValid: false, 
      error: 'Password must contain at least one lowercase letter',
      errorAr: 'كلمة المرور يجب أن تحتوي على حرف صغير واحد على الأقل'
    };
  }

  // Check for at least one number
  if (!/\d/.test(password)) {
    return { 
      isValid: false, 
      error: 'Password must contain at least one number',
      errorAr: 'كلمة المرور يجب أن تحتوي على رقم واحد على الأقل'
    };
  }

  // Check for at least one special character
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return { 
      isValid: false, 
      error: 'Password must contain at least one special character',
      errorAr: 'كلمة المرور يجب أن تحتوي على رمز خاص واحد على الأقل'
    };
  }

  return { isValid: true, error: null, errorAr: null };
};

/**
 * Phone number validation
 * @param {string} phone - Phone number to validate
 * @returns {object} - { isValid: boolean, error: string, errorAr: string }
 */
const validatePhone = (phone) => {
  if (!phone) {
    return { 
      isValid: false, 
      error: 'Phone number is required',
      errorAr: 'رقم الهاتف مطلوب'
    };
  }

  // Remove spaces and special characters
  const cleanPhone = phone.replace(/[\s\-\(\)\+]/g, '');

  // Phone regex - must be between 10 and 15 digits
  const phoneRegex = /^\d{10,15}$/;
  
  if (!phoneRegex.test(cleanPhone)) {
    return { 
      isValid: false, 
      error: 'Phone number must be between 10 and 15 digits',
      errorAr: 'رقم الهاتف يجب أن يكون بين 10 و 15 رقماً'
    };
  }

  return { isValid: true, error: null, errorAr: null };
};

/**
 * Name validation
 * @param {string} name - Name to validate
 * @param {string} fieldName - Field name for error message
 * @returns {object} - { isValid: boolean, error: string, errorAr: string }
 */
const validateName = (name, fieldName = 'Name') => {
  if (!name) {
    return { 
      isValid: false, 
      error: `${fieldName} is required`,
      errorAr: `${fieldName} مطلوب`
    };
  }

  if (name.length < 2) {
    return { 
      isValid: false, 
      error: `${fieldName} must be at least 2 characters long`,
      errorAr: `${fieldName} يجب أن يكون حرفين على الأقل`
    };
  }

  if (name.length > 100) {
    return { 
      isValid: false, 
      error: `${fieldName} must be less than 100 characters`,
      errorAr: `${fieldName} يجب أن يكون أقل من 100 حرف`
    };
  }

  // Allow letters, spaces, hyphens, apostrophes, and periods (for titles like Dr., Mr.)
  const nameRegex = /^[a-zA-Z\u0600-\u06FF\s\-\'\.\u0590-\u05FF]+$/;
  
  if (!nameRegex.test(name)) {
    return { 
      isValid: false, 
      error: `${fieldName} can only contain letters, spaces, hyphens, and apostrophes`,
      errorAr: `${fieldName} يمكن أن يحتوي فقط على أحرف ومسافات وشرطات وعلامات اقتباس`
    };
  }

  return { isValid: true, error: null, errorAr: null };
};

/**
 * Role validation
 * @param {string} role - Role to validate
 * @returns {object} - { isValid: boolean, error: string, errorAr: string }
 */
const validateRole = (role) => {
  if (!role) {
    return { 
      isValid: false, 
      error: 'Role is required',
      errorAr: 'الدور مطلوب'
    };
  }

  const validRoles = ['patient', 'doctor', 'nurse', 'admin'];
  
  if (!validRoles.includes(role)) {
    return { 
      isValid: false, 
      error: `Invalid role. Must be one of: ${validRoles.join(', ')}`,
      errorAr: `دور غير صالح. يجب أن يكون واحداً من: ${validRoles.join(', ')}`
    };
  }

  return { isValid: true, error: null, errorAr: null };
};

/**
 * Age validation
 * @param {number} age - Age to validate
 * @returns {object} - { isValid: boolean, error: string, errorAr: string }
 */
const validateAge = (age) => {
  if (age === undefined || age === null || age === '') {
    return { isValid: true, error: null, errorAr: null }; // Age is optional
  }

  const ageNum = parseInt(age);

  if (isNaN(ageNum)) {
    return { 
      isValid: false, 
      error: 'Age must be a valid number',
      errorAr: 'العمر يجب أن يكون رقماً صالحاً'
    };
  }

  if (ageNum < 1 || ageNum > 150) {
    return { 
      isValid: false, 
      error: 'Age must be between 1 and 150',
      errorAr: 'العمر يجب أن يكون بين 1 و 150'
    };
  }

  return { isValid: true, error: null, errorAr: null };
};

/**
 * Blood type validation
 * @param {string} bloodType - Blood type to validate
 * @returns {object} - { isValid: boolean, error: string, errorAr: string }
 */
const validateBloodType = (bloodType) => {
  if (!bloodType || bloodType === '') {
    return { isValid: true, error: null, errorAr: null }; // Blood type is optional
  }

  const validBloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];
  
  if (!validBloodTypes.includes(bloodType)) {
    return { 
      isValid: false, 
      error: `Invalid blood type. Must be one of: ${validBloodTypes.join(', ')}`,
      errorAr: `فصيلة الدم غير صالحة. يجب أن تكون واحدة من: ${validBloodTypes.join(', ')}`
    };
  }

  return { isValid: true, error: null, errorAr: null };
};

/**
 * Chronic diseases validation
 * @param {string} chronicDiseases - Chronic diseases to validate
 * @returns {object} - { isValid: boolean, error: string, errorAr: string }
 */
const validateChronicDiseases = (chronicDiseases) => {
  if (!chronicDiseases || chronicDiseases === '') {
    return { isValid: true, error: null, errorAr: null }; // Chronic diseases is optional
  }

  const validDiseases = [
    'none',
    // Cardiology
    'diabetes', 'hypertension', 'heart_disease', 'heart_failure', 'arrhythmia', 
    'coronary_artery_disease', 'angina', 'myocardial_infarction',
    // Respiratory
    'asthma', 'copd', 'pulmonary_fibrosis', 'sleep_apnea',
    // Neurology
    'epilepsy', 'stroke', 'migraine', 'parkinsons', 'multiple_sclerosis', 'alzheimers',
    // Endocrinology
    'thyroid_disorder', 'hypothyroidism', 'hyperthyroidism', 'obesity', 'metabolic_syndrome',
    // Gastroenterology
    'liver_disease', 'hepatitis', 'cirrhosis', 'ibs', 'crohns', 'ulcerative_colitis', 
    'gerd', 'gastritis', 'peptic_ulcer',
    // Nephrology
    'kidney_disease', 'chronic_kidney_disease', 'kidney_stones', 'nephrotic_syndrome',
    // Rheumatology
    'arthritis', 'rheumatoid_arthritis', 'osteoarthritis', 'lupus', 'gout', 'fibromyalgia',
    // Hematology
    'anemia', 'sickle_cell', 'thalassemia', 'hemophilia', 'leukemia',
    // Dermatology
    'psoriasis', 'eczema', 'vitiligo', 'acne',
    // Oncology
    'cancer', 'breast_cancer', 'lung_cancer', 'colon_cancer', 'prostate_cancer',
    // Psychiatry
    'depression', 'anxiety', 'bipolar_disorder', 'schizophrenia', 'ocd',
    // Ophthalmology
    'glaucoma', 'cataract', 'diabetic_retinopathy', 'macular_degeneration',
    // ENT
    'sinusitis', 'allergic_rhinitis', 'tonsillitis', 'vertigo',
    // Gynecology
    'pcos', 'endometriosis', 'fibroids', 'menopause',
    // Orthopedics
    'osteoporosis', 'scoliosis', 'herniated_disc',
    // Infectious
    'hepatitis_b', 'hepatitis_c', 'hiv', 'tuberculosis',
    // Other
    'autoimmune_disease', 'cystic_fibrosis', 'other'
  ];
  
  if (!validDiseases.includes(chronicDiseases)) {
    return { 
      isValid: false, 
      error: 'Invalid chronic disease selection',
      errorAr: 'اختيار الأمراض المزمنة غير صالح'
    };
  }

  return { isValid: true, error: null, errorAr: null };
};

/**
 * Gender validation
 * @param {string} gender - Gender to validate
 * @returns {object} - { isValid: boolean, error: string, errorAr: string }
 */
const validateGender = (gender) => {
  if (!gender || gender === '') {
    return { isValid: true, error: null, errorAr: null }; // Gender is optional
  }

  const validGenders = ['Male', 'Female', 'Other', 'Not specified'];
  
  if (!validGenders.includes(gender)) {
    return { 
      isValid: false, 
      error: `Invalid gender. Must be one of: ${validGenders.join(', ')}`,
      errorAr: `الجنس غير صالح. يجب أن يكون واحداً من: ${validGenders.join(', ')}`
    };
  }

  return { isValid: true, error: null, errorAr: null };
};

/**
 * Medical ID validation
 * @param {string} medicalId - Medical ID to validate
 * @param {string} role - Role (doctor or nurse)
 * @returns {object} - { isValid: boolean, error: string, errorAr: string }
 */
const validateMedicalId = (medicalId, role) => {
  if (!medicalId || medicalId === '') {
    return { isValid: true, error: null, errorAr: null }; // Medical ID is optional during registration
  }

  if (medicalId.length < 3) {
    return { 
      isValid: false, 
      error: 'Medical ID must be at least 3 characters long',
      errorAr: 'المعرف الطبي يجب أن يكون 3 أحرف على الأقل'
    };
  }

  if (medicalId.length > 50) {
    return { 
      isValid: false, 
      error: 'Medical ID must be less than 50 characters',
      errorAr: 'المعرف الطبي يجب أن يكون أقل من 50 حرف'
    };
  }

  // Allow alphanumeric characters and some special characters
  const medicalIdRegex = /^[a-zA-Z0-9\-_]+$/;
  
  if (!medicalIdRegex.test(medicalId)) {
    return { 
      isValid: false, 
      error: 'Medical ID can only contain letters, numbers, hyphens, and underscores',
      errorAr: 'المعرف الطبي يمكن أن يحتوي فقط على أحرف وأرقام وشرطات وشرطات سفلية'
    };
  }

  return { isValid: true, error: null, errorAr: null };
};

/**
 * Specialization validation (for doctors)
 * @param {string} specialization - Specialization to validate
 * @returns {object} - { isValid: boolean, error: string, errorAr: string }
 */
const validateSpecialization = (specialization) => {
  if (!specialization || specialization === '') {
    return { isValid: true, error: null, errorAr: null }; // Specialization is optional
  }

  if (specialization.length < 2) {
    return { 
      isValid: false, 
      error: 'Specialization must be at least 2 characters long',
      errorAr: 'التخصص يجب أن يكون حرفين على الأقل'
    };
  }

  if (specialization.length > 100) {
    return { 
      isValid: false, 
      error: 'Specialization must be less than 100 characters',
      errorAr: 'التخصص يجب أن يكون أقل من 100 حرف'
    };
  }

  // Validate that specialization is in Arabic and matches allowed values
  const validArabicSpecializations = [
    'أمراض القلب',
    'الأعصاب',
    'طب الأطفال',
    'الجلدية',
    'العظام',
    'النساء والتوليد',
    'العيون',
    'الأذن والأنف والحنجرة',
    'الطب النفسي',
    'الكلى',
    'الجهاز الهضمي',
    'الجهاز التنفسي',
    'الغدد الصماء',
    'الأورام',
    'الجراحة العامة',
    'الطب الباطني',
    'الطب العام',
    'general_medicine',
    'cardiology',
    'neurology',
    'pediatrics',
    'dermatology',
    'orthopedics',
    'obstetrics_gynecology',
    'ophthalmology',
    'ent',
    'psychiatry',
    'nephrology',
    'gastroenterology',
    'pulmonology',
    'endocrinology',
    'oncology',
    'general_surgery',
    'internal_medicine',
    'family_medicine'
  ];

  if (!validArabicSpecializations.includes(specialization)) {
    return { 
      isValid: false, 
      error: 'Specialization must match one of the allowed values',
      errorAr: 'التخصص يجب أن يطابق أحد القيم المسموح بها'
    };
  }

  return { isValid: true, error: null, errorAr: null };
};

/**
 * Department validation (for nurses)
 * @param {string} department - Department to validate
 * @returns {object} - { isValid: boolean, error: string, errorAr: string }
 */
const validateDepartment = (department) => {
  if (!department || department === '') {
    return { isValid: true, error: null, errorAr: null }; // Department is optional
  }

  if (department.length < 2) {
    return { 
      isValid: false, 
      error: 'Department must be at least 2 characters long',
      errorAr: 'القسم يجب أن يكون حرفين على الأقل'
    };
  }

  if (department.length > 100) {
    return { 
      isValid: false, 
      error: 'Department must be less than 100 characters',
      errorAr: 'القسم يجب أن يكون أقل من 100 حرف'
    };
  }

  return { isValid: true, error: null, errorAr: null };
};

/**
 * Shift validation (for nurses)
 * @param {string} shift - Shift to validate
 * @returns {object} - { isValid: boolean, error: string, errorAr: string }
 */
const validateShift = (shift) => {
  if (!shift || shift === '') {
    return { isValid: true, error: null, errorAr: null }; // Shift is optional
  }

  const validShifts = ['morning', 'evening', 'night', 'rotating', 'Morning', 'Evening', 'Night', 'Rotating', 'صباحي', 'مسائي', 'ليلي', 'دوام'];
  
  if (!validShifts.includes(shift)) {
    return { 
      isValid: false, 
      error: `Invalid shift. Must be one of: ${validShifts.join(', ')}`,
      errorAr: `المناوبة غير صالحة. يجب أن تكون واحدة من: ${validShifts.join(', ')}`
    };
  }

  return { isValid: true, error: null, errorAr: null };
};

/**
 * Years of experience validation
 * @param {number} yearsExperience - Years of experience to validate
 * @returns {object} - { isValid: boolean, error: string, errorAr: string }
 */
const validateYearsExperience = (yearsExperience) => {
  if (yearsExperience === undefined || yearsExperience === null || yearsExperience === '') {
    return { isValid: true, error: null, errorAr: null }; // Years of experience is optional
  }

  const years = parseInt(yearsExperience);

  if (isNaN(years)) {
    return { 
      isValid: false, 
      error: 'Years of experience must be a valid number',
      errorAr: 'سنوات الخبرة يجب أن تكون رقماً صالحاً'
    };
  }

  if (years < 0 || years > 70) {
    return { 
      isValid: false, 
      error: 'Years of experience must be between 0 and 70',
      errorAr: 'سنوات الخبرة يجب أن تكون بين 0 و 70'
    };
  }

  return { isValid: true, error: null, errorAr: null };
};

/**
 * Weight validation
 * @param {number} weight - Weight to validate
 * @returns {object} - { isValid: boolean, error: string, errorAr: string }
 */
const validateWeight = (weight) => {
  if (weight === undefined || weight === null || weight === '') {
    return { isValid: true, error: null, errorAr: null }; // Weight is optional
  }

  const weightNum = parseFloat(weight);

  if (isNaN(weightNum)) {
    return { 
      isValid: false, 
      error: 'Weight must be a valid number',
      errorAr: 'الوزن يجب أن يكون رقماً صالحاً'
    };
  }

  if (weightNum < 0 || weightNum > 500) {
    return { 
      isValid: false, 
      error: 'Weight must be between 0 and 500 kg',
      errorAr: 'الوزن يجب أن يكون بين 0 و 500 كجم'
    };
  }

  return { isValid: true, error: null, errorAr: null };
};

/**
 * Height validation
 * @param {number} height - Height to validate
 * @returns {object} - { isValid: boolean, error: string, errorAr: string }
 */
const validateHeight = (height) => {
  if (height === undefined || height === null || height === '') {
    return { isValid: true, error: null, errorAr: null }; // Height is optional
  }

  const heightNum = parseFloat(height);

  if (isNaN(heightNum)) {
    return { 
      isValid: false, 
      error: 'Height must be a valid number',
      errorAr: 'الطول يجب أن يكون رقماً صالحاً'
    };
  }

  if (heightNum < 0 || heightNum > 300) {
    return { 
      isValid: false, 
      error: 'Height must be between 0 and 300 cm',
      errorAr: 'الطول يجب أن يكون بين 0 و 300 سم'
    };
  }

  return { isValid: true, error: null, errorAr: null };
};

/**
 * Generate unique medical ID
 * @param {string} role - Role (doctor or nurse)
 * @param {string} prefix - Custom prefix (optional)
 * @returns {string} - Unique medical ID
 */
const generateUniqueMedicalId = (role, prefix = null) => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  
  const rolePrefix = prefix || (role === 'doctor' ? 'DOC' : 'NUR');
  
  return `${rolePrefix}-${timestamp}-${random}`.toUpperCase();
};

/**
 * Comprehensive registration validation
 * @param {object} data - Registration data
 * @returns {object} - { isValid: boolean, errors: array, errorsAr: array }
 */
const validateRegistration = (data) => {
  const errors = [];
  const errorsAr = [];

  // Validate required fields
  const emailValidation = validateEmail(data.email);
  if (!emailValidation.isValid) {
    errors.push(emailValidation.error);
    errorsAr.push(emailValidation.errorAr);
  }

  const passwordValidation = validatePassword(data.password);
  if (!passwordValidation.isValid) {
    errors.push(passwordValidation.error);
    errorsAr.push(passwordValidation.errorAr);
  }

  const phoneValidation = validatePhone(data.phone);
  if (!phoneValidation.isValid) {
    errors.push(phoneValidation.error);
    errorsAr.push(phoneValidation.errorAr);
  }

  const nameValidation = validateName(data.fullName, 'Full name');
  if (!nameValidation.isValid) {
    errors.push(nameValidation.error);
    errorsAr.push(nameValidation.errorAr);
  }

  const roleValidation = validateRole(data.role);
  if (!roleValidation.isValid) {
    errors.push(roleValidation.error);
    errorsAr.push(roleValidation.errorAr);
  }

  // Validate optional fields based on role
  if (data.role === 'patient') {
    const ageValidation = validateAge(data.age);
    if (!ageValidation.isValid) {
      errors.push(ageValidation.error);
      errorsAr.push(ageValidation.errorAr);
    }

    const bloodTypeValidation = validateBloodType(data.bloodType);
    if (!bloodTypeValidation.isValid) {
      errors.push(bloodTypeValidation.error);
      errorsAr.push(bloodTypeValidation.errorAr);
    }

    const genderValidation = validateGender(data.gender);
    if (!genderValidation.isValid) {
      errors.push(genderValidation.error);
      errorsAr.push(genderValidation.errorAr);
    }

    const weightValidation = validateWeight(data.weight);
    if (!weightValidation.isValid) {
      errors.push(weightValidation.error);
      errorsAr.push(weightValidation.errorAr);
    }

    const heightValidation = validateHeight(data.height);
    if (!heightValidation.isValid) {
      errors.push(heightValidation.error);
      errorsAr.push(heightValidation.errorAr);
    }

    const chronicDiseasesValidation = validateChronicDiseases(data.chronicDiseases);
    if (!chronicDiseasesValidation.isValid) {
      errors.push(chronicDiseasesValidation.error);
      errorsAr.push(chronicDiseasesValidation.errorAr);
    }
  }

  if (data.role === 'doctor') {
    const medicalIdValidation = validateMedicalId(data.medicalId, 'doctor');
    if (!medicalIdValidation.isValid) {
      errors.push(medicalIdValidation.error);
      errorsAr.push(medicalIdValidation.errorAr);
    }

    const specializationValidation = validateSpecialization(data.specialization);
    if (!specializationValidation.isValid) {
      errors.push(specializationValidation.error);
      errorsAr.push(specializationValidation.errorAr);
    }
  }

  if (data.role === 'nurse') {
    const medicalIdValidation = validateMedicalId(data.medicalId, 'nurse');
    if (!medicalIdValidation.isValid) {
      errors.push(medicalIdValidation.error);
      errorsAr.push(medicalIdValidation.errorAr);
    }

    const specializationValidation = validateSpecialization(data.specialization);
    if (!specializationValidation.isValid) {
      errors.push(specializationValidation.error);
      errorsAr.push(specializationValidation.errorAr);
    }

    const departmentValidation = validateDepartment(data.department);
    if (!departmentValidation.isValid) {
      errors.push(departmentValidation.error);
      errorsAr.push(departmentValidation.errorAr);
    }

    const shiftValidation = validateShift(data.shift);
    if (!shiftValidation.isValid) {
      errors.push(shiftValidation.error);
      errorsAr.push(shiftValidation.errorAr);
    }

    const yearsValidation = validateYearsExperience(data.yearsExperience);
    if (!yearsValidation.isValid) {
      errors.push(yearsValidation.error);
      errorsAr.push(yearsValidation.errorAr);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    errorsAr
  };
};

module.exports = {
  validateEmail,
  validatePassword,
  validatePhone,
  validateName,
  validateRole,
  validateAge,
  validateBloodType,
  validateChronicDiseases,
  validateGender,
  validateMedicalId,
  validateSpecialization,
  validateDepartment,
  validateShift,
  validateYearsExperience,
  validateWeight,
  validateHeight,
  validateRegistration
};

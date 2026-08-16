// Frontend validation utilities matching backend validation

export interface ValidationResult {
  isValid: boolean;
  error: string;
  errorAr: string;
}

export const validateEmail = (email: string): ValidationResult => {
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

  return { isValid: true, error: '', errorAr: '' };
};

export const validatePassword = (password: string): ValidationResult => {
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

  if (!/[A-Z]/.test(password)) {
    return {
      isValid: false,
      error: 'Password must contain at least one uppercase letter',
      errorAr: 'كلمة المرور يجب أن تحتوي على حرف كبير واحد على الأقل'
    };
  }

  if (!/[a-z]/.test(password)) {
    return {
      isValid: false,
      error: 'Password must contain at least one lowercase letter',
      errorAr: 'كلمة المرور يجب أن تحتوي على حرف صغير واحد على الأقل'
    };
  }

  if (!/\d/.test(password)) {
    return {
      isValid: false,
      error: 'Password must contain at least one number',
      errorAr: 'كلمة المرور يجب أن تحتوي على رقم واحد على الأقل'
    };
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return {
      isValid: false,
      error: 'Password must contain at least one special character',
      errorAr: 'كلمة المرور يجب أن تحتوي على رمز خاص واحد على الأقل'
    };
  }

  return { isValid: true, error: '', errorAr: '' };
};

export const validatePhone = (phone: string): ValidationResult => {
  if (!phone) {
    return {
      isValid: false,
      error: 'Phone number is required',
      errorAr: 'رقم الهاتف مطلوب'
    };
  }

  const cleanPhone = phone.replace(/[\s\-\(\)\+]/g, '');
  const phoneRegex = /^\d{10,15}$/;
  
  if (!phoneRegex.test(cleanPhone)) {
    return {
      isValid: false,
      error: 'Phone number must be between 10 and 15 digits',
      errorAr: 'رقم الهاتف يجب أن يكون بين 10 و 15 رقماً'
    };
  }

  return { isValid: true, error: '', errorAr: '' };
};

export const validateName = (name: string, fieldName: string = 'Name'): ValidationResult => {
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

  const nameRegex = /^[a-zA-Z\u0600-\u06FF\s\-\'\.\u0590-\u05FF]+$/;
  
  if (!nameRegex.test(name)) {
    return {
      isValid: false,
      error: `${fieldName} can only contain letters, spaces, hyphens, and apostrophes`,
      errorAr: `${fieldName} يمكن أن يحتوي فقط على أحرف ومسافات وشرطات وعلامات اقتباس`
    };
  }

  return { isValid: true, error: '', errorAr: '' };
};

export const validateAge = (age: string): ValidationResult => {
  if (!age) {
    return { isValid: true, error: '', errorAr: '' };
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

  return { isValid: true, error: '', errorAr: '' };
};

export const validateWeight = (weight: string): ValidationResult => {
  if (!weight) {
    return { isValid: true, error: '', errorAr: '' };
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

  return { isValid: true, error: '', errorAr: '' };
};

export const validateHeight = (height: string): ValidationResult => {
  if (!height) {
    return { isValid: true, error: '', errorAr: '' };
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

  return { isValid: true, error: '', errorAr: '' };
};

export const validateMedicalId = (medicalId: string): ValidationResult => {
  if (!medicalId) {
    return { isValid: true, error: '', errorAr: '' };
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

  const medicalIdRegex = /^[a-zA-Z0-9\-_]+$/;
  
  if (!medicalIdRegex.test(medicalId)) {
    return {
      isValid: false,
      error: 'Medical ID can only contain letters, numbers, hyphens, and underscores',
      errorAr: 'المعرف الطبي يمكن أن يحتوي فقط على أحرف وأرقام وشرطات وشرطات سفلية'
    };
  }

  return { isValid: true, error: '', errorAr: '' };
};

export const validateYearsExperience = (years: string): ValidationResult => {
  if (!years) {
    return { isValid: true, error: '', errorAr: '' };
  }

  const yearsNum = parseInt(years);

  if (isNaN(yearsNum)) {
    return {
      isValid: false,
      error: 'Years of experience must be a valid number',
      errorAr: 'سنوات الخبرة يجب أن تكون رقماً صالحاً'
    };
  }

  if (yearsNum < 0 || yearsNum > 70) {
    return {
      isValid: false,
      error: 'Years of experience must be between 0 and 70',
      errorAr: 'سنوات الخبرة يجب أن تكون بين 0 و 70'
    };
  }

  return { isValid: true, error: '', errorAr: '' };
};

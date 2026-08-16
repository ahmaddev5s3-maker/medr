// Test file for validation functions
const {
  validateEmail,
  validatePassword,
  validatePhone,
  validateName,
  validateRole,
  validateAge,
  validateBloodType,
  validateGender,
  validateMedicalId,
  validateSpecialization,
  validateDepartment,
  validateShift,
  validateYearsExperience,
  validateWeight,
  validateHeight,
  generateUniqueMedicalId,
  validateRegistration
} = require('./middleware/validation');

console.log('=== Testing Validation Functions ===\n');

// Test email validation
console.log('--- Email Validation ---');
console.log('Valid email:', validateEmail('test@example.com'));
console.log('Invalid email:', validateEmail('invalid-email'));
console.log('Missing email:', validateEmail(''));
console.log('Too long email:', validateEmail('a'.repeat(101) + '@example.com'));

// Test password validation
console.log('\n--- Password Validation ---');
console.log('Valid password:', validatePassword('Test123!@#'));
console.log('Too short:', validatePassword('Test1!'));
console.log('No uppercase:', validatePassword('test123!@#'));
console.log('No lowercase:', validatePassword('TEST123!@#'));
console.log('No number:', validatePassword('TestABC!@#'));
console.log('No special char:', validatePassword('Test123456'));

// Test phone validation
console.log('\n--- Phone Validation ---');
console.log('Valid phone:', validatePhone('+1234567890'));
console.log('Invalid phone:', validatePhone('123'));
console.log('Missing phone:', validatePhone(''));

// Test name validation
console.log('\n--- Name Validation ---');
console.log('Valid name:', validateName('John Doe'));
console.log('Too short:', validateName('J'));
console.log('Too long:', validateName('A'.repeat(101)));
console.log('Invalid characters:', validateName('John123'));

// Test role validation
console.log('\n--- Role Validation ---');
console.log('Valid role:', validateRole('doctor'));
console.log('Invalid role:', validateRole('invalid'));
console.log('Missing role:', validateRole(''));

// Test age validation
console.log('\n--- Age Validation ---');
console.log('Valid age:', validateAge(25));
console.log('Invalid age:', validateAge(200));
console.log('Negative age:', validateAge(-5));
console.log('Optional age:', validateAge(''));

// Test blood type validation
console.log('\n--- Blood Type Validation ---');
console.log('Valid blood type:', validateBloodType('A+'));
console.log('Invalid blood type:', validateBloodType('X'));
console.log('Optional blood type:', validateBloodType(''));

// Test gender validation
console.log('\n--- Gender Validation ---');
console.log('Valid gender:', validateGender('Male'));
console.log('Invalid gender:', validateGender('Invalid'));
console.log('Optional gender:', validateGender(''));

// Test medical ID validation
console.log('\n--- Medical ID Validation ---');
console.log('Valid medical ID:', validateMedicalId('DOC-12345', 'doctor'));
console.log('Too short:', validateMedicalId('AB', 'doctor'));
console.log('Invalid characters:', validateMedicalId('DOC@123', 'doctor'));
console.log('Optional medical ID:', validateMedicalId('', 'doctor'));

// Test specialization validation
console.log('\n--- Specialization Validation ---');
console.log('Valid specialization:', validateSpecialization('Cardiology'));
console.log('Too short:', validateSpecialization('A'));
console.log('Optional specialization:', validateSpecialization(''));

// Test department validation
console.log('\n--- Department Validation ---');
console.log('Valid department:', validateDepartment('Emergency'));
console.log('Too short:', validateDepartment('A'));
console.log('Optional department:', validateDepartment(''));

// Test shift validation
console.log('\n--- Shift Validation ---');
console.log('Valid shift:', validateShift('morning'));
console.log('Invalid shift:', validateShift('invalid'));
console.log('Optional shift:', validateShift(''));

// Test years experience validation
console.log('\n--- Years Experience Validation ---');
console.log('Valid years:', validateYearsExperience(5));
console.log('Invalid years:', validateYearsExperience(100));
console.log('Optional years:', validateYearsExperience(''));

// Test weight validation
console.log('\n--- Weight Validation ---');
console.log('Valid weight:', validateWeight(70));
console.log('Invalid weight:', validateWeight(600));
console.log('Optional weight:', validateWeight(''));

// Test height validation
console.log('\n--- Height Validation ---');
console.log('Valid height:', validateHeight(175));
console.log('Invalid height:', validateHeight(400));
console.log('Optional height:', validateHeight(''));

// Test medical ID generation
console.log('\n--- Medical ID Generation ---');
console.log('Doctor ID:', generateUniqueMedicalId('doctor'));
console.log('Nurse ID:', generateUniqueMedicalId('nurse'));
console.log('Custom prefix:', generateUniqueMedicalId('doctor', 'MED'));

// Test comprehensive registration validation
console.log('\n--- Registration Validation ---');
const validPatient = {
  fullName: 'John Doe',
  email: 'john@example.com',
  password: 'Test123!@#',
  role: 'patient',
  phone: '+1234567890',
  gender: 'Male',
  age: 30,
  bloodType: 'A+',
  weight: 70,
  height: 175
};
console.log('Valid patient:', validateRegistration(validPatient));

const invalidPatient = {
  fullName: 'J',
  email: 'invalid-email',
  password: 'weak',
  role: 'invalid',
  phone: '123'
};
console.log('Invalid patient:', validateRegistration(invalidPatient));

const validDoctor = {
  fullName: 'Dr. Smith',
  email: 'smith@example.com',
  password: 'Test123!@#',
  role: 'doctor',
  phone: '+1234567890',
  medicalId: 'DOC-12345',
  specialization: 'Cardiology',
  gender: 'Male'
};
console.log('Valid doctor:', validateRegistration(validDoctor));

const validNurse = {
  fullName: 'Nurse Jane',
  email: 'jane@example.com',
  password: 'Test123!@#',
  role: 'nurse',
  phone: '+1234567890',
  medicalId: 'NUR-67890',
  department: 'Emergency',
  shift: 'morning',
  yearsExperience: 5
};
console.log('Valid nurse:', validateRegistration(validNurse));

console.log('\n=== Validation Tests Complete ===');

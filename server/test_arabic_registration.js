const { validateSpecialization } = require('./middleware/validation');

// Test Arabic specialization validation
console.log('Testing Arabic specialization validation...\n');

const testCases = [
  { value: 'أمراض القلب', shouldPass: true },
  { value: 'الأعصاب', shouldPass: true },
  { value: 'طب الأطفال', shouldPass: true },
  { value: 'cardiology', shouldPass: false },
  { value: 'Cardiology', shouldPass: false },
  { value: 'قلب', shouldPass: false },
  { value: '', shouldPass: true }, // Empty is optional
  { value: null, shouldPass: true }, // Null is optional
];

let passed = 0;
let failed = 0;

testCases.forEach((test, index) => {
  const result = validateSpecialization(test.value);
  const actualPass = result.isValid;
  
  if (actualPass === test.shouldPass) {
    console.log(`✓ Test ${index + 1}: "${test.value}" - Expected ${test.shouldPass}, Got ${actualPass}`);
    passed++;
  } else {
    console.log(`✗ Test ${index + 1}: "${test.value}" - Expected ${test.shouldPass}, Got ${actualPass}`);
    console.log(`  Error: ${result.errorAr || 'None'}`);
    failed++;
  }
});

console.log(`\nResults: ${passed} passed, ${failed} failed`);

if (failed === 0) {
  console.log('\n✓ All validation tests passed!');
  process.exit(0);
} else {
  console.log('\n✗ Some validation tests failed!');
  process.exit(1);
}

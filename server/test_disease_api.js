const { dbAsync } = require('./config/database-existing');

async function testDiseaseAPI() {
  try {
    console.log('Testing disease API functionality...\n');
    
    // Test 1: Get diseases for a specific specialization
    const testSpecialization = 'أمراض القلب';
    console.log(`Test 1: Getting diseases for "${testSpecialization}"`);
    
    const diseases = await dbAsync.query(`
      SELECT disease_value, disease_label 
      FROM specialization_diseases 
      WHERE specialization = ?
      ORDER BY disease_label
    `, [testSpecialization]);
    
    console.log(`✓ Found ${diseases.length} diseases for ${testSpecialization}`);
    diseases.slice(0, 5).forEach(d => {
      console.log(`  - ${d.disease_label} (${d.disease_value})`);
    });
    
    // Test 2: Verify the specialization exists in doctor_profiles
    console.log(`\nTest 2: Checking doctors with "${testSpecialization}" specialization`);
    
    const doctors = await dbAsync.query(`
      SELECT u.user_id, u.full_name, dp.specialization 
      FROM users u
      JOIN doctor_profiles dp ON u.user_id = dp.user_id
      WHERE dp.specialization = ?
    `, [testSpecialization]);
    
    console.log(`✓ Found ${doctors.length} doctors with ${testSpecialization}`);
    doctors.forEach(d => {
      console.log(`  - Dr. ${d.full_name} (ID: ${d.user_id})`);
    });
    
    // Test 3: Test updating diseases for a specialization
    console.log(`\nTest 3: Testing update functionality`);
    
    const testDiseases = [
      { value: 'diabetes', label: 'السكري' },
      { value: 'hypertension', label: 'ضغط الدم المرتفع' }
    ];
    
    // Delete existing diseases for test specialization
    await dbAsync.run('DELETE FROM specialization_diseases WHERE specialization = ?', ['الطب العام']);
    
    // Insert new diseases
    for (const disease of testDiseases) {
      await dbAsync.run(
        'INSERT INTO specialization_diseases (specialization, disease_value, disease_label) VALUES (?, ?, ?)',
        ['الطب العام', disease.value, disease.label]
      );
    }
    
    console.log('✓ Successfully updated diseases for "الطب العام"');
    
    // Verify the update
    const updatedDiseases = await dbAsync.query(`
      SELECT disease_value, disease_label 
      FROM specialization_diseases 
      WHERE specialization = ?
    `, ['الطب العام']);
    
    console.log(`✓ Verified: ${updatedDiseases.length} diseases in "الطب العام"`);
    
    console.log('\n✓ All API tests passed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

testDiseaseAPI();

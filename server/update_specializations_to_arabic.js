const { dbAsync } = require('./config/database-existing');

async function updateSpecializationsToArabic() {
  try {
    console.log('Updating doctor specializations to Arabic...');
    
    // Mapping of current specializations to Arabic equivalents
    const specializationMap = {
      'قلب': 'أمراض القلب',
      'تخطيط قلب': 'أمراض القلب',
      'pulmonology': 'الجهاز التنفسي',
      'العيون': 'العيون',
      'جراحة الأعصاب': 'الأعصاب',
      // Add more mappings as needed
    };
    
    // Get all current specializations
    const profiles = await dbAsync.query(`
      SELECT dp.user_id, u.full_name, dp.specialization 
      FROM doctor_profiles dp
      JOIN users u ON dp.user_id = u.user_id
      WHERE dp.specialization IS NOT NULL AND dp.specialization != ""
    `);
    
    console.log('\nCurrent specializations and updates:');
    let updateCount = 0;
    
    for (const profile of profiles) {
      const currentSpec = profile.specialization;
      let newSpec = currentSpec;
      
      // Check if current specialization needs mapping
      if (specializationMap[currentSpec]) {
        newSpec = specializationMap[currentSpec];
      }
      // If it's not in the map and not Arabic, set to default
      else if (!/^[\u0600-\u06FF\s]+$/.test(currentSpec)) {
        newSpec = 'الطب العام'; // Default to General Medicine
        console.log(`  - User ${profile.user_id} (${profile.full_name}): "${currentSpec}" -> "${newSpec}" (non-Arabic, set to default)`);
      } else {
        console.log(`  - User ${profile.user_id} (${profile.full_name}): "${currentSpec}" (already Arabic, no change)`);
        continue;
      }
      
      if (newSpec !== currentSpec) {
        await dbAsync.run(
          'UPDATE doctor_profiles SET specialization = ? WHERE user_id = ?',
          [newSpec, profile.user_id]
        );
        console.log(`  ✓ Updated User ${profile.user_id} (${profile.full_name}): "${currentSpec}" -> "${newSpec}"`);
        updateCount++;
      }
    }
    
    console.log(`\n✓ Updated ${updateCount} specializations to Arabic`);
    
    // Verify the updates
    const updatedProfiles = await dbAsync.query(`
      SELECT dp.user_id, u.full_name, dp.specialization 
      FROM doctor_profiles dp
      JOIN users u ON dp.user_id = u.user_id
      WHERE dp.specialization IS NOT NULL AND dp.specialization != ""
    `);
    
    console.log('\nUpdated specializations in doctor_profiles:');
    updatedProfiles.forEach(p => {
      console.log(` - User ${p.user_id} (${p.full_name}): ${p.specialization}`);
    });
    
    console.log('\n✓ Specialization update completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

updateSpecializationsToArabic();

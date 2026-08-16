const { dbAsync } = require('./config/database-existing');

async function checkDoctorSpecializations() {
  try {
    console.log('Checking doctor_profiles specializations...');
    
    const profiles = await dbAsync.query(`
      SELECT dp.user_id, u.full_name, dp.specialization 
      FROM doctor_profiles dp
      JOIN users u ON dp.user_id = u.user_id
      WHERE dp.specialization IS NOT NULL AND dp.specialization != ""
    `);
    
    console.log('\nCurrent specializations in doctor_profiles:');
    profiles.forEach(p => {
      console.log(` - User ${p.user_id} (${p.full_name}): ${p.specialization}`);
    });
    
    if (profiles.length === 0) {
      console.log('\nNo specializations found in doctor_profiles');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkDoctorSpecializations();

const { dbAsync } = require('./config/database-existing');

async function addGenderColumns() {
  try {
    console.log('Adding gender column to doctor_profiles table...');
    
    try {
      await dbAsync.run('ALTER TABLE doctor_profiles ADD COLUMN gender VARCHAR(20) DEFAULT "Not specified"');
      console.log('✓ Gender column added successfully to doctor_profiles');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('✓ Gender column already exists in doctor_profiles');
      } else {
        throw error;
      }
    }
    
    console.log('Adding gender column to nurse_profiles table...');
    
    try {
      await dbAsync.run('ALTER TABLE nurse_profiles ADD COLUMN gender VARCHAR(20) DEFAULT "Not specified"');
      console.log('✓ Gender column added successfully to nurse_profiles');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('✓ Gender column already exists in nurse_profiles');
      } else {
        throw error;
      }
    }
    
    // Verify the columns were added
    const doctorColumns = await dbAsync.query('DESCRIBE doctor_profiles');
    console.log('Updated doctor_profiles columns:', doctorColumns.map(c => c.Field));
    
    const nurseColumns = await dbAsync.query('DESCRIBE nurse_profiles');
    console.log('Updated nurse_profiles columns:', nurseColumns.map(c => c.Field));
    
    console.log('✓ Gender columns setup completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error adding gender columns:', error.message);
    process.exit(1);
  }
}

addGenderColumns();
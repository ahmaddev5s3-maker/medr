const mysql = require('mysql2/promise');
require('dotenv').config();

async function addNurseSpecialization() {
  try {
    // Create database connection
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'med_tt'
    });

    console.log('Connected to database successfully!');

    // Check if specialization column exists
    const [columns] = await connection.query(`
      SHOW COLUMNS FROM nurse_profiles LIKE 'specialization'
    `);

    if (columns.length === 0) {
      // Add specialization column
      await connection.query(`
        ALTER TABLE nurse_profiles 
        ADD COLUMN specialization VARCHAR(100) AFTER medical_id
      `);
      console.log('✓ Added specialization column to nurse_profiles table');
    } else {
      console.log('✓ Specialization column already exists in nurse_profiles table');
    }

    await connection.end();
    console.log('\n✓ Operation completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

addNurseSpecialization();

const { dbAsync } = require('./config/database-existing');

async function createMedicalNotesTable() {
  try {
    console.log('Creating medical_notes table...');

    // Create the medical_notes table
    await dbAsync.run(`
      CREATE TABLE IF NOT EXISTS medical_notes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        patient_id INT NOT NULL,
        doctor_id INT NOT NULL,
        note_text TEXT NOT NULL,
        diagnosis TEXT,
        prescription TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES users(user_id) ON DELETE CASCADE,
        FOREIGN KEY (doctor_id) REFERENCES users(user_id) ON DELETE CASCADE,
        INDEX idx_patient_id (patient_id),
        INDEX idx_doctor_id (doctor_id),
        INDEX idx_created_at (created_at)
      )
    `);

    console.log('✓ medical_notes table created successfully');

    // Check if table exists and show structure
    const tableExists = await dbAsync.get(
      `SELECT COUNT(*) AS count
       FROM information_schema.tables
       WHERE table_schema = DATABASE() AND table_name = 'medical_notes'`
    );

    console.log(`✓ Table verification: ${tableExists.count > 0 ? 'Table exists' : 'Table not found'}`);

    console.log('✓ Medical notes setup completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error creating medical_notes table:', error);
    process.exit(1);
  }
}

createMedicalNotesTable();
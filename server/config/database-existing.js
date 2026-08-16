const mysql = require('mysql2/promise');

// MySQL connection configuration for existing database
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  // password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'med_tt',
  charset: 'utf8mb4'
};

// Create connection pool
const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test connection
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('Connected to existing MySQL database successfully!');
    console.log(`Database: ${dbConfig.database}`);
    console.log(`Host: ${dbConfig.host}:${dbConfig.port}`);
    
    // Test a simple query to verify connection
    const [rows] = await connection.execute('SHOW TABLES');
    console.log(`Found ${rows.length} tables in database`);
    
    connection.release();
    return true;
  } catch (error) {
    console.error('Error connecting to MySQL database:', error.message);
    return false;
  }
}

// Database query helper functions
const dbAsync = {
  // Execute a query and return results
  query: async (sql, params = []) => {
    try {
      const [rows] = await pool.execute(sql, params);
      return rows;
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  },

  // Execute a query and return the first result
  get: async (sql, params = []) => {
    try {
      const rows = await dbAsync.query(sql, params);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('Database get error:', error);
      throw error;
    }
  },

  // Execute an INSERT query and return the insert ID
  run: async (sql, params = []) => {
    try {
      const [result] = await pool.execute(sql, params);
      return {
        id: result.insertId,
        changes: result.affectedRows
      };
    } catch (error) {
      console.error('Database run error:', error);
      throw error;
    }
  },

  // Execute multiple queries in a transaction
  transaction: async (queries) => {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      
      const results = [];
      for (const { sql, params } of queries) {
        const [result] = await connection.execute(sql, params);
        results.push({
          id: result.insertId,
          changes: result.affectedRows,
          rows: result
        });
      }
      
      await connection.commit();
      return results;
    } catch (error) {
      await connection.rollback();
      console.error('Transaction error:', error);
      throw error;
    } finally {
      connection.release();
    }
  }
};

// Check if required tables exist
async function checkTables() {
  try {
    console.log('Checking existing tables...');
    
    // List of expected tables based on the schema
    const expectedTables = [
      'users',
      'patient_profiles', 
      'lab_results',
      'medical_reports',
      'vitalsigns',
      'doctor_patient_assignment'
    ];
    
    const [existingTables] = await pool.execute('SHOW TABLES');
    const tableNames = existingTables.map(row => Object.values(row)[0]);
    
    console.log('Existing tables:', tableNames);
    
    // Check and update appointments table if it exists
    if (tableNames.includes('appointments')) {
      await updateAppointmentsTable();
    }
    
    const missingTables = expectedTables.filter(table => !tableNames.includes(table));
    
    if (missingTables.length > 0) {
      console.log('Missing tables:', missingTables);
      console.log('Please ensure all required tables exist in your med_tt database');
      return false;
    } else {
      console.log('All required tables found!');
      return true;
    }
  } catch (error) {
    console.error('Error checking tables:', error);
    return false;
  }
}

// Update appointments table to add missing columns
async function updateAppointmentsTable() {
  try {
    console.log('Checking appointments table structure...');
    const [columns] = await pool.execute('DESCRIBE appointments');
    const columnNames = columns.map(col => col.Field);
    
    console.log('Current columns:', columnNames);
    
    // Add missing columns
    if (!columnNames.includes('confirmed_time')) {
      console.log('Adding confirmed_time column...');
      await pool.execute('ALTER TABLE appointments ADD COLUMN confirmed_time TIME');
    }
    
    if (!columnNames.includes('confirmed_date')) {
      console.log('Adding confirmed_date column...');
      await pool.execute('ALTER TABLE appointments ADD COLUMN confirmed_date DATE');
    }
    
    // Update status ENUM to include 'canceled'
    const statusColumn = columns.find(col => col.Field === 'status');
    if (statusColumn && !statusColumn.Type.includes('canceled')) {
      console.log('Updating status ENUM to include canceled...');
      await pool.execute("ALTER TABLE appointments MODIFY COLUMN status ENUM('pending', 'confirmed', 'rejected', 'canceled') DEFAULT 'pending'");
    }
    
    // Create indexes if they don't exist
    try {
      await pool.execute('CREATE INDEX IF NOT EXISTS idx_appointments_doctor_id ON appointments(doctor_id)');
      await pool.execute('CREATE INDEX IF NOT EXISTS idx_appointments_patient_id ON appointments(patient_id)');
      await pool.execute('CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status)');
      await pool.execute('CREATE INDEX IF NOT EXISTS idx_appointments_requested_date ON appointments(requested_date)');
    } catch (indexError) {
      console.log('Note: Some indexes might already exist');
    }
    
    console.log('Appointments table updated successfully!');
  } catch (error) {
    console.error('Error updating appointments table:', error);
    // Don't throw error, continue with existing table
  }
}

module.exports = {
  pool,
  dbAsync,
  testConnection,
  checkTables
};

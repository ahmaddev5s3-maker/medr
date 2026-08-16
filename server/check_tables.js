const { dbAsync } = require('./config/database-existing');

async function checkTables() {
  try {
    console.log('Checking database connection...');
    console.log('Database name from config: med_tt');
    
    const tables = await dbAsync.query('SHOW TABLES');
    console.log('\nTables in database:');
    tables.forEach(t => console.log(' -', Object.values(t)[0]));
    
    if (tables.some(t => Object.values(t)[0] === 'specialization_diseases')) {
      console.log('\n✓ specialization_diseases table exists');
      
      const count = await dbAsync.get('SELECT COUNT(*) as count FROM specialization_diseases');
      console.log(`✓ Total disease associations: ${count.count}`);
      
      const sample = await dbAsync.query('SELECT * FROM specialization_diseases LIMIT 5');
      console.log('\nSample data:');
      sample.forEach(row => {
        console.log(` - ${row.specialization}: ${row.disease_label} (${row.disease_value})`);
      });
    } else {
      console.log('\n✗ specialization_diseases table does NOT exist');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkTables();

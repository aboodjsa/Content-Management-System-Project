const fs = require('fs');
const path = require('path');
const { pool, testConnection } = require('../config/database');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const runMigration = async () => {
  console.log('Starting database migration...');

  const connected = await testConnection();
  if (!connected) {
    console.error('Failed to connect to database. Aborting migration.');
    process.exit(1);
  }

  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    await pool.query(schema);
    console.log('Schema migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
};

runMigration();

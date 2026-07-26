const fs = require('fs');
const path = require('path');
const { pool, testConnection } = require('../config/database');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const runSeed = async () => {
  console.log('Starting database seeding...');

  const connected = await testConnection();
  if (!connected) {
    console.error('Failed to connect to database. Aborting seed.');
    process.exit(1);
  }

  try {
    const seedPath = path.join(__dirname, 'seed.sql');
    const seed = fs.readFileSync(seedPath, 'utf8');

    await pool.query(seed);
    console.log('Database seeding completed successfully!');
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
};

runSeed();

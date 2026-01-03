const { Pool } = require('pg');

const ADMIN_DB_CONFIG = {
  user: 'pg',
  host: 'localhost',
  password: 'pg',
  port: 5432,
};

const TEST_DB_NAME = 'ems_test_db';

// Create a new connection to the PostgreSQL server (without specifying a database)
const adminPool = new Pool(ADMIN_DB_CONFIG);

/**
 * Creates a test database and runs migrations
 */
async function createTestDatabase() {
  // Create test database if it doesn't exist
  try {
    await adminPool.query(`CREATE DATABASE ${TEST_DB_NAME}`);
  } catch (err) {
    // Database might already exist, which is fine
    if (err.code !== '42P04') throw err;
  }

  // Connect to the test database
  const testPool = new Pool({
    ...ADMIN_DB_CONFIG,
    database: TEST_DB_NAME,
  });

  try {
    // Run migrations
    await testPool.query(`
      CREATE TABLE IF NOT EXISTS Class (
        class_id SERIAL PRIMARY KEY,
        name VARCHAR(50) NOT NULL,
        section VARCHAR(50),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS Subject (
        subject_id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- Add other table creation statements from your schema
      -- ...
    `);
  } finally {
    await testPool.end();
  }
}

/**
 * Drops the test database
 */
async function dropTestDatabase() {
  try {
    // Terminate all connections to the test database
    await adminPool.query(`
      SELECT pg_terminate_backend(pg_stat_activity.pid)
      FROM pg_stat_activity
      WHERE pg_stat_activity.datname = $1
      AND pid <> pg_backend_pid();
    `, [TEST_DB_NAME]);

    // Drop the test database
    await adminPool.query(`DROP DATABASE IF EXISTS ${TEST_DB_NAME}`);
  } catch (err) {
    console.error('Error dropping test database:', err);
    throw err;
  }
}

module.exports = {
  createTestDatabase,
  dropTestDatabase,
  TEST_DB_NAME,
  getTestPoolConfig: () => ({
    ...ADMIN_DB_CONFIG,
    database: TEST_DB_NAME,
  }),
};

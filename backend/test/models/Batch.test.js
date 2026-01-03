const { Pool } = require('pg');
const Batch = require('../../src/models/Batch');
const { createTestDatabase, dropTestDatabase } = require('../testUtils');

// Test database configuration
const testPool = new Pool({
  user: 'pg',
  host: 'localhost',
  database: 'ems_test_db',
  password: 'pg',
  port: 5432,
});

// Mock the database module
jest.mock('../../src/config/db', () => ({
  query: jest.fn((text, params) => testPool.query(text, params)),
}));

describe('Batch Model', () => {
  beforeAll(async () => {
    // Create test database and tables
    await createTestDatabase();
  });

  afterAll(async () => {
    // Drop test database
    await dropTestDatabase();
    await testPool.end();
  });

  beforeEach(async () => {
    // Clear test data before each test
    await testPool.query('TRUNCATE TABLE Batch CASCADE');
  });

  describe('create()', () => {
    it('should create a new batch', async () => {
      const batchData = {
        name: '2023-2024',
        start_date: '2023-06-01',
        end_date: '2024-05-31',
        description: 'Academic year 2023-2024',
      };

      const newBatch = await Batch.create(batchData);
      
      expect(newBatch).toHaveProperty('batch_id');
      expect(newBatch.name).toBe(batchData.name);
      expect(newBatch.start_date).toEqual(expect.any(Date));
      expect(newBatch.end_date).toEqual(expect.any(Date));
      expect(newBatch.description).toBe(batchData.description);
      expect(newBatch).toHaveProperty('created_at');
      expect(newBatch).toHaveProperty('updated_at');
    });
  });

  describe('findById()', () => {
    it('should find a batch by ID', async () => {
      const { rows: [insertedBatch] } = await testPool.query(
        `INSERT INTO Batch (name, start_date, end_date, description) 
         VALUES ($1, $2, $3, $4) 
         RETURNING *`,
        ['2023-2024', '2023-06-01', '2024-05-31', 'Academic year 2023-2024']
      );

      const batch = await Batch.findById(insertedBatch.batch_id);
      
      expect(batch).toBeDefined();
      expect(batch.batch_id).toBe(insertedBatch.batch_id);
      expect(batch.name).toBe('2023-2024');
      expect(batch.description).toBe('Academic year 2023-2024');
    });

    it('should return null for non-existent batch', async () => {
      const batch = await Batch.findById(9999);
      expect(batch).toBeNull();
    });
  });

  describe('findByName()', () => {
    it('should find a batch by name (case insensitive)', async () => {
      await testPool.query(
        `INSERT INTO Batch (name, start_date, end_date) 
         VALUES ($1, $2, $3)`,
        ['2023-2024', '2023-06-01', '2024-05-31']
      );

      const batch = await Batch.findByName('2023-2024');
      
      expect(batch).toBeDefined();
      expect(batch.name).toBe('2023-2024');
    });
  });

  describe('getActiveBatches()', () => {
    beforeEach(async () => {
      // Insert test data
      const today = new Date();
      const lastYear = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
      const nextYear = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate());
      
      await testPool.query(
        `INSERT INTO Batch (name, start_date, end_date) VALUES 
          ('2022-2023', $1, $2),
          ('2023-2024', $3, $4),
          ('2024-2025', $5, $6)`,
        [
          lastYear.toISOString().split('T')[0], 
          today.toISOString().split('T')[0],
          today.toISOString().split('T')[0],
          nextYear.toISOString().split('T')[0],
          nextYear.toISOString().split('T')[0],
          nextYear.toISOString().split('T')[0]
        ]
      );
    });

    it('should return active batches', async () => {
      const activeBatches = await Batch.getActiveBatches();
      
      // Should return batches that end today or in the future
      expect(activeBatches.length).toBe(2);
      expect(activeBatches.some(b => b.name === '2023-2024')).toBe(true);
      expect(activeBatches.some(b => b.name === '2024-2025')).toBe(true);
    });
  });

  describe('getBatchesWithLectureCount()', () => {
    beforeEach(async () => {
      // Insert test data
      await testPool.query(`
        INSERT INTO Batch (name, start_date, end_date) VALUES 
          ('2023-2024', '2023-06-01', '2024-05-31'),
          ('2024-2025', '2024-06-01', '2025-05-31');
          
        INSERT INTO Subject (name, description) VALUES 
          ('Math', 'Mathematics'),
          ('Science', 'Science');
          
        INSERT INTO Topic (subject_id, name, description) VALUES 
          (1, 'Algebra', 'Algebra topics'),
          (2, 'Physics', 'Physics topics');
          
        INSERT INTO Lecture (batch_id, subject_id, topic_id, date, duration, description) VALUES
          (1, 1, 1, '2023-06-01', '01:30:00', 'Introduction to Algebra'),
          (1, 1, 1, '2023-06-08', '01:30:00', 'Linear Equations'),
          (1, 2, 2, '2023-06-02', '01:30:00', 'Introduction to Physics');
      `);
    });

    it('should return batches with lecture count', async () => {
      const batches = await Batch.getBatchesWithLectureCount();
      
      expect(batches.length).toBe(2);
      
      const batch2023 = batches.find(b => b.name === '2023-2024');
      expect(batch2023.lecture_count).toBe('3');
      
      const batch2024 = batches.find(b => b.name === '2024-2025');
      expect(batch2024.lecture_count).toBe('0');
    });
  });

  describe('getBatchesBySubject()', () => {
    beforeEach(async () => {
      // Insert test data
      await testPool.query(`
        INSERT INTO Batch (name, start_date, end_date) VALUES 
          ('2023-2024', '2023-06-01', '2024-05-31'),
          ('2024-2025', '2024-06-01', '2025-05-31');
          
        INSERT INTO Subject (name, description) VALUES 
          ('Math', 'Mathematics'),
          ('Science', 'Science');
          
        INSERT INTO Topic (subject_id, name, description) VALUES 
          (1, 'Algebra', 'Algebra topics'),
          (2, 'Physics', 'Physics topics');
          
        INSERT INTO Lecture (batch_id, subject_id, topic_id, date, duration, description) VALUES
          (1, 1, 1, '2023-06-01', '01:30:00', 'Introduction to Algebra'),
          (1, 2, 2, '2023-06-02', '01:30:00', 'Introduction to Physics'),
          (2, 1, 1, '2024-06-01', '01:30:00', 'Advanced Algebra');
      `);
    });

    it('should return batches that have lectures for a specific subject', async () => {
      const batches = await Batch.getBatchesBySubject(1); // Math subject
      
      expect(batches.length).toBe(2);
      expect(batches.some(b => b.name === '2023-2024')).toBe(true);
      expect(batches.some(b => b.name === '2024-2025')).toBe(true);
    });

    it('should return empty array for subject with no lectures', async () => {
      await testPool.query(
        'INSERT INTO Subject (name, description) VALUES ($1, $2)',
        ['History', 'History subject']
      );
      
      const batches = await Batch.getBatchesBySubject(3); // New subject with no lectures
      expect(batches).toHaveLength(0);
    });
  });
});

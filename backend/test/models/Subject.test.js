const { Pool } = require('pg');
const Subject = require('../../src/models/Subject');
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

describe('Subject Model', () => {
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
    await testPool.query('TRUNCATE TABLE Subject CASCADE');
  });

  describe('create()', () => {
    it('should create a new subject', async () => {
      const subjectData = {
        name: 'Mathematics',
        description: 'Study of numbers, quantities, and shapes',
      };

      const subject = await Subject.create(subjectData);
      
      expect(subject).toHaveProperty('subject_id');
      expect(subject.name).toBe(subjectData.name);
      expect(subject.description).toBe(subjectData.description);
      expect(subject).toHaveProperty('created_at');
      expect(subject).toHaveProperty('updated_at');
    });
  });

  describe('findById()', () => {
    it('should find a subject by ID', async () => {
      const { rows: [insertedSubject] } = await testPool.query(
        'INSERT INTO Subject (name, description) VALUES ($1, $2) RETURNING *',
        ['Physics', 'Study of matter and energy']
      );

      const subject = await Subject.findById(insertedSubject.subject_id);
      
      expect(subject).toBeDefined();
      expect(subject.subject_id).toBe(insertedSubject.subject_id);
      expect(subject.name).toBe('Physics');
    });

    it('should return null for non-existent subject', async () => {
      const subject = await Subject.findById(9999);
      expect(subject).toBeNull();
    });
  });

  describe('findByName()', () => {
    it('should find a subject by name (case insensitive)', async () => {
      await testPool.query(
        'INSERT INTO Subject (name, description) VALUES ($1, $2)',
        ['Chemistry', 'Study of substances']
      );

      const subject = await Subject.findByName('chemistry');
      
      expect(subject).toBeDefined();
      expect(subject.name).toBe('Chemistry');
    });
  });

  describe('update()', () => {
    it('should update a subject', async () => {
      const { rows: [insertedSubject] } = await testPool.query(
        'INSERT INTO Subject (name, description) VALUES ($1, $2) RETURNING *',
        ['Biology', 'Study of living organisms']
      );

      const updates = {
        name: 'Advanced Biology',
        description: 'In-depth study of living organisms',
      };

      const updatedSubject = await Subject.update(insertedSubject.subject_id, updates);
      
      expect(updatedSubject).toBeDefined();
      expect(updatedSubject.name).toBe(updates.name);
      expect(updatedSubject.description).toBe(updates.description);
    });
  });

  describe('delete()', () => {
    it('should delete a subject', async () => {
      const { rows: [insertedSubject] } = await testPool.query(
        'INSERT INTO Subject (name, description) VALUES ($1, $2) RETURNING *',
        ['History', 'Study of past events']
      );

      const deleted = await Subject.delete(insertedSubject.subject_id);
      expect(deleted).toBe(true);

      const subject = await Subject.findById(insertedSubject.subject_id);
      expect(subject).toBeNull();
    });
  });

  describe('search()', () => {
    beforeEach(async () => {
      // Insert test data
      await testPool.query(
        'INSERT INTO Subject (name, description) VALUES ($1, $2)',
        ['Computer Science', 'Study of computation and information']
      );
      await testPool.query(
        'INSERT INTO Subject (name, description) VALUES ($1, $2)',
        ['Data Science', 'Study of data analysis']
      );
    });

    it('should find subjects matching the search query', async () => {
      const results = await Subject.search('science');
      expect(results.length).toBe(2);
      expect(results.some(s => s.name === 'Computer Science')).toBe(true);
      expect(results.some(s => s.name === 'Data Science')).toBe(true);
    });
  });
});

const { Pool } = require('pg');
const Class = require('../../src/models/Class');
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

describe('Class Model', () => {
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
    await testPool.query('TRUNCATE TABLE Class CASCADE');
  });

  describe('create()', () => {
    it('should create a new class', async () => {
      const classData = {
        name: '10',
        section: 'A',
      };

      const newClass = await Class.create(classData);
      
      expect(newClass).toHaveProperty('class_id');
      expect(newClass.name).toBe(classData.name);
      expect(newClass.section).toBe(classData.section);
      expect(newClass).toHaveProperty('created_at');
      expect(newClass).toHaveProperty('updated_at');
    });
  });

  describe('findById()', () => {
    it('should find a class by ID', async () => {
      const { rows: [insertedClass] } = await testPool.query(
        'INSERT INTO Class (name, section) VALUES ($1, $2) RETURNING *',
        ['10', 'B']
      );

      const foundClass = await Class.findById(insertedClass.class_id);
      
      expect(foundClass).toBeDefined();
      expect(foundClass.class_id).toBe(insertedClass.class_id);
      expect(foundClass.name).toBe('10');
      expect(foundClass.section).toBe('B');
    });

    it('should return null for non-existent class', async () => {
      const foundClass = await Class.findById(9999);
      expect(foundClass).toBeNull();
    });
  });

  describe('findByNameAndSection()', () => {
    it('should find a class by name and section (case insensitive)', async () => {
      await testPool.query(
        'INSERT INTO Class (name, section) VALUES ($1, $2)',
        ['9', 'C']
      );

      const foundClass = await Class.findByNameAndSection('9', 'c');
      
      expect(foundClass).toBeDefined();
      expect(foundClass.name).toBe('9');
      expect(foundClass.section).toBe('C');
    });
  });

  describe('update()', () => {
    it('should update a class', async () => {
      const { rows: [insertedClass] } = await testPool.query(
        'INSERT INTO Class (name, section) VALUES ($1, $2) RETURNING *',
        ['8', 'A']
      );

      const updates = {
        name: '8',
        section: 'B',
      };

      const updatedClass = await Class.update(insertedClass.class_id, updates);
      
      expect(updatedClass).toBeDefined();
      expect(updatedClass.name).toBe(updates.name);
      expect(updatedClass.section).toBe(updates.section);
    });
  });

  describe('delete()', () => {
    it('should delete a class', async () => {
      const { rows: [insertedClass] } = await testPool.query(
        'INSERT INTO Class (name, section) VALUES ($1, $2) RETURNING *',
        ['7', 'A']
      );

      const deleted = await Class.delete(insertedClass.class_id);
      expect(deleted).toBe(true);

      const foundClass = await Class.findById(insertedClass.class_id);
      expect(foundClass).toBeNull();
    });
  });

  describe('getClassesWithStudentCount()', () => {
    beforeEach(async () => {
      // Insert test data
      await testPool.query(`
        INSERT INTO Class (name, section) VALUES 
          ('10', 'A'),
          ('10', 'B'),
          ('9', 'A');
          
        INSERT INTO Student (name, class_id) VALUES
          ('Student 1', 1),
          ('Student 2', 1),
          ('Student 3', 2);
      `);
    });

    it('should return classes with student count', async () => {
      const classes = await Class.getClassesWithStudentCount();
      
      expect(classes.length).toBe(3);
      
      const class10A = classes.find(c => c.name === '10' && c.section === 'A');
      expect(class10A.student_count).toBe('2');
      
      const class10B = classes.find(c => c.name === '10' && c.section === 'B');
      expect(class10B.student_count).toBe('1');
      
      const class9A = classes.find(c => c.name === '9' && c.section === 'A');
      expect(class9A.student_count).toBe('0');
    });
  });

  describe('getClassesWithSubjects()', () => {
    beforeEach(async () => {
      // Insert test data
      await testPool.query(`
        INSERT INTO Class (name, section) VALUES 
          ('10', 'A'),
          ('10', 'B');
          
        INSERT INTO Subject (name, description) VALUES
          ('Math', 'Mathematics'),
          ('Science', 'Science');
          
        INSERT INTO Timetable (class_id, subject_id, exam_date, start_time, end_time) VALUES
          (1, 1, '2023-01-01', '09:00:00', '10:30:00'),
          (1, 2, '2023-01-02', '09:00:00', '10:30:00'),
          (2, 1, '2023-01-01', '09:00:00', '10:30:00');
      `);
    });

    it('should return classes that have subjects in the timetable', async () => {
      const classes = await Class.getClassesWithSubjects();
      
      expect(classes.length).toBe(2);
      expect(classes.some(c => c.name === '10' && c.section === 'A')).toBe(true);
      expect(classes.some(c => c.name === '10' && c.section === 'B')).toBe(true);
    });
  });
});

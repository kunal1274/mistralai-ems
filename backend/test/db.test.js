const { Pool } = require('pg');
const { expect } = require('@jest/globals');

// Test database configuration
const testPool = new Pool({
  user: 'pg',
  host: 'localhost',
  database: 'ems_test_db',
  password: 'pg',
  port: 5432,
});

describe('Database Schema', () => {
  beforeAll(async () => {
    // Create test database if it doesn't exist
    const adminPool = new Pool({
      user: 'pg',
      host: 'localhost',
      password: 'pg',
      port: 5432,
    });

    try {
      await adminPool.query('CREATE DATABASE ems_test_db');
    } catch (err) {
      // Database might already exist, which is fine
      if (err.code !== '42P04') throw err;
    } finally {
      await adminPool.end();
    }
  });

  afterAll(async () => {
    await testPool.end();
  });

  const testTable = async (tableName, expectedColumns) => {
    const result = await testPool.query(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_name = $1
      ORDER BY ordinal_position
    `, [tableName]);

    const columns = result.rows.map(row => row.column_name);
    expect(columns).toEqual(expect.arrayContaining(expectedColumns));
  };

  test('Class table has correct columns', async () => {
    await testTable('class', ['class_id', 'name', 'section', 'created_at', 'updated_at']);
  });

  test('Subject table has correct columns', async () => {
    await testTable('subject', ['subject_id', 'name', 'description', 'created_at', 'updated_at']);
  });

  test('Exam table has correct columns', async () => {
    await testTable('exam', ['exam_id', 'name', 'date', 'type', 'created_at', 'updated_at']);
  });

  test('Student table has correct columns', async () => {
    await testTable('student', ['student_id', 'name', 'email', 'class_id', 'created_at', 'updated_at']);
  });

  test('Teacher table has correct columns', async () => {
    await testTable('teacher', ['teacher_id', 'name', 'email', 'subject_id', 'created_at', 'updated_at']);
  });

  test('Parent table has correct columns', async () => {
    await testTable('parent', ['parent_id', 'name', 'email', 'contact', 'created_at', 'updated_at']);
  });

  test('Marks table has correct columns', async () => {
    await testTable('marks', [
      'mark_id', 'student_id', 'exam_id', 'subject_id', 
      'marks_obtained', 'max_marks', 'created_at', 'updated_at'
    ]);
  });

  test('Timetable table has correct columns', async () => {
    await testTable('timetable', [
      'timetable_id', 'exam_id', 'subject_id', 'class_id',
      'exam_date', 'start_time', 'end_time', 'created_at', 'updated_at'
    ]);
  });

  test('GradingRules table has correct columns', async () => {
    await testTable('gradingrules', [
      'rule_id', 'exam_type', 'min_marks', 'max_marks',
      'grade', 'grade_point', 'created_at', 'updated_at'
    ]);
  });

  test('QuestionPaper table has correct columns', async () => {
    await testTable('questionpaper', [
      'paper_id', 'subject_id', 'exam_id', 'file_path',
      'total_marks', 'created_at', 'updated_at'
    ]);
  });

  test('ReportCard table has correct columns', async () => {
    await testTable('reportcard', [
      'report_id', 'student_id', 'exam_id', 'total_marks_obtained',
      'total_max_marks', 'percentage', 'grade', 'rank_in_class',
      'created_at', 'updated_at'
    ]);
  });
});

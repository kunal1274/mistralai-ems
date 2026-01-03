const BaseModel = require('./BaseModel');

class Class extends BaseModel {
  static tableName = 'Class';
  static primaryKey = 'class_id';
  
  // Custom methods for Class model
  static async findByNameAndSection(name, section) {
    const { rows } = await this.query(
      'SELECT * FROM Class WHERE LOWER(name) = LOWER($1) AND LOWER(section) = LOWER($2)',
      [name, section]
    );
    return rows[0] || null;
  }
  
  static async getClassesWithStudentCount() {
    const { rows } = await this.query(`
      SELECT c.*, COUNT(s.student_id) as student_count
      FROM Class c
      LEFT JOIN Student s ON c.class_id = s.class_id
      GROUP BY c.class_id
      ORDER BY c.name, c.section
    `);
    return rows;
  }
  
  static async getClassesWithSubjects() {
    const { rows } = await this.query(`
      SELECT DISTINCT c.*
      FROM Class c
      JOIN Timetable t ON c.class_id = t.class_id
      JOIN Subject s ON t.subject_id = s.subject_id
      ORDER BY c.name, c.section
    `);
    return rows;
  }
}

module.exports = Class;

const BaseModel = require('./BaseModel');

class Subject extends BaseModel {
  static tableName = 'Subject';
  static primaryKey = 'subject_id';
  
  // Custom methods for Subject model
  static async findByName(name) {
    const { rows } = await this.query(
      'SELECT * FROM Subject WHERE LOWER(name) = LOWER($1)',
      [name]
    );
    return rows[0] || null;
  }
  
  static async search(query) {
    const { rows } = await this.query(
      'SELECT * FROM Subject WHERE LOWER(name) LIKE LOWER($1) OR LOWER(description) LIKE LOWER($1)',
      [`%${query}%`]
    );
    return rows;
  }
  
  static async getSubjectsWithExamCount() {
    const { rows } = await this.query(`
      SELECT s.*, COUNT(e.exam_id) as exam_count
      FROM Subject s
      LEFT JOIN Exam e ON s.subject_id = e.subject_id
      GROUP BY s.subject_id
      ORDER BY s.name
    `);
    return rows;
  }
}

module.exports = Subject;

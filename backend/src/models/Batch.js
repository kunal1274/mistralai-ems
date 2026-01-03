const BaseModel = require('./BaseModel');

class Batch extends BaseModel {
  static tableName = 'Batch';
  static primaryKey = 'batch_id';
  
  // Custom methods for Batch model
  static async findByName(name) {
    const { rows } = await this.query(
      'SELECT * FROM Batch WHERE LOWER(name) = LOWER($1)',
      [name]
    );
    return rows[0] || null;
  }
  
  static async getActiveBatches() {
    const { rows } = await this.query(`
      SELECT * FROM Batch 
      WHERE end_date >= CURRENT_DATE
      ORDER BY start_date
    `);
    return rows;
  }
  
  static async getBatchesWithLectureCount() {
    const { rows } = await this.query(`
      SELECT b.*, COUNT(l.lecture_id) as lecture_count
      FROM Batch b
      LEFT JOIN Lecture l ON b.batch_id = l.batch_id
      GROUP BY b.batch_id
      ORDER BY b.start_date DESC
    `);
    return rows;
  }
  
  static async getBatchesBySubject(subjectId) {
    const { rows } = await this.query(`
      SELECT DISTINCT b.*
      FROM Batch b
      JOIN Lecture l ON b.batch_id = l.batch_id
      WHERE l.subject_id = $1
      ORDER BY b.start_date DESC
    `, [subjectId]);
    return rows;
  }
}

module.exports = Batch;

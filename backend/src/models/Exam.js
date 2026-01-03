const BaseModel = require('./BaseModel');

class Exam extends BaseModel {
  static tableName = 'Exam';
  static primaryKey = 'exam_id';
  
  // Custom methods for Exam model
  static async findUpcoming() {
    const { rows } = await this.query(
      'SELECT * FROM Exam WHERE date >= CURRENT_DATE ORDER BY date ASC'
    );
    return rows;
  }
  
  static async findByType(type) {
    const { rows } = await this.query(
      'SELECT * FROM Exam WHERE type = $1 ORDER BY date DESC',
      [type]
    );
    return rows;
  }
}

module.exports = Exam;

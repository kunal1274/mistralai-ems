const db = require('../config/db');

class BaseModel {
  static tableName = '';
  
  static async findAll() {
    const { rows } = await db.query(`SELECT * FROM ${this.tableName}`);
    return rows;
  }
  
  static async findById(id) {
    const { rows } = await db.query(
      `SELECT * FROM ${this.tableName} WHERE ${this.primaryKey} = $1`,
      [id]
    );
    return rows[0] || null;
  }
  
  static async create(data) {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const placeholders = values.map((_, i) => `$${i + 1}`);
    
    const { rows } = await db.query(
      `INSERT INTO ${this.tableName} (${columns.join(', ')})
       VALUES (${placeholders.join(', ')})
       RETURNING *`,
      values
    );
    return rows[0];
  }
  
  static async update(id, data) {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const setClause = columns.map((col, i) => `${col} = $${i + 1}`).join(', ');
    
    const { rows } = await db.query(
      `UPDATE ${this.tableName}
       SET ${setClause}, updated_at = NOW()
       WHERE ${this.primaryKey} = $${columns.length + 1}
       RETURNING *`,
      [...values, id]
    );
    return rows[0] || null;
  }
  
  static async delete(id) {
    const { rowCount } = await db.query(
      `DELETE FROM ${this.tableName} WHERE ${this.primaryKey} = $1`,
      [id]
    );
    return rowCount > 0;
  }
}

module.exports = BaseModel;

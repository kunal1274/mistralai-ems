const BaseModel = require('./BaseModel');

class Topic extends BaseModel {
  static tableName = 'Topic';
  static primaryKey = 'topic_id';

  /**
   * Find topics by subject ID
   * @param {number} subjectId - The ID of the subject
   * @returns {Promise<Array>} Array of topics
   */
  static async findBySubjectId(subjectId) {
    const query = `
      SELECT t.*, s.name as subject_name 
      FROM "${this.tableName}" t
      JOIN "Subject" s ON t.subject_id = s.subject_id
      WHERE t.subject_id = $1
      ORDER BY t.name
    `;
    const { rows } = await this.query(query, [subjectId]);
    return rows;
  }

  /**
   * Search topics by name (case-insensitive)
   * @param {string} searchTerm - The search term
   * @returns {Promise<Array>} Array of matching topics
   */
  static async search(searchTerm) {
    const query = `
      SELECT t.*, s.name as subject_name 
      FROM "${this.tableName}" t
      JOIN "Subject" s ON t.subject_id = s.subject_id
      WHERE LOWER(t.name) LIKE LOWER($1) 
      OR LOWER(t.description) LIKE LOWER($1)
      ORDER BY t.name
      LIMIT 50
    `;
    const { rows } = await this.query(query, [`%${searchTerm}%`]);
    return rows;
  }

  /**
   * Get topic with subject details
   * @param {number} topicId - The ID of the topic
   * @returns {Promise<Object|null>} Topic with subject details or null if not found
   */
  static async getWithSubject(topicId) {
    const query = `
      SELECT t.*, s.name as subject_name, s.description as subject_description
      FROM "${this.tableName}" t
      JOIN "Subject" s ON t.subject_id = s.subject_id
      WHERE t.topic_id = $1
    `;
    const { rows } = await this.query(query, [topicId]);
    return rows[0] || null;
  }

  /**
   * Get topics with lecture counts
   * @param {number} [subjectId] - Optional subject ID to filter by
   * @returns {Promise<Array>} Array of topics with lecture counts
   */
  static async getWithLectureCount(subjectId) {
    let query = `
      SELECT 
        t.*, 
        s.name as subject_name,
        COUNT(l.lecture_id) as lecture_count
      FROM "${this.tableName}" t
      JOIN "Subject" s ON t.subject_id = s.subject_id
      LEFT JOIN "Lecture" l ON t.topic_id = l.topic_id
    `;
    
    const params = [];
    if (subjectId) {
      query += ' WHERE t.subject_id = $1';
      params.push(subjectId);
    }
    
    query += ' GROUP BY t.topic_id, s.name ORDER BY t.name';
    
    const { rows } = await this.query(query, params);
    return rows;
  }
}

module.exports = Topic;

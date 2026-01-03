const BaseModel = require('./BaseModel');

class Lecture extends BaseModel {
  static tableName = 'Lecture';
  static primaryKey = 'lecture_id';

  /**
   * Get lectures with details (batch, subject, topic)
   * @param {Object} filters - Filter criteria
   * @returns {Promise<Array>} Array of lectures with details
   */
  static async getLecturesWithDetails(filters = {}) {
    const { 
      batch_id, 
      subject_id, 
      topic_id, 
      start_date, 
      end_date,
      status,
      page = 1,
      limit = 10
    } = filters;

    let query = `
      SELECT 
        l.*,
        b.name as batch_name,
        s.name as subject_name,
        t.name as topic_name,
        t.description as topic_description,
        CONCAT(DATE(l.lecture_date), ' ', l.start_time) as start_datetime,
        CONCAT(DATE(l.lecture_date), ' ', l.end_time) as end_datetime
      FROM "${this.tableName}" l
      JOIN "Batch" b ON l.batch_id = b.batch_id
      JOIN "Subject" s ON l.subject_id = s.subject_id
      LEFT JOIN "Topic" t ON l.topic_id = t.topic_id
    `;

    const conditions = [];
    const params = [];
    let paramCount = 1;

    if (batch_id) {
      conditions.push(`l.batch_id = $${paramCount++}`);
      params.push(batch_id);
    }

    if (subject_id) {
      conditions.push(`l.subject_id = $${paramCount++}`);
      params.push(subject_id);
    }

    if (topic_id) {
      conditions.push(`l.topic_id = $${paramCount++}`);
      params.push(topic_id);
    }

    if (start_date) {
      conditions.push(`l.lecture_date >= $${paramCount++}`);
      params.push(start_date);
    }

    if (end_date) {
      conditions.push(`l.lecture_date <= $${paramCount++}`);
      params.push(end_date);
    }

    if (status) {
      conditions.push(`l.status = $${paramCount++}`);
      params.push(status);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    // Add sorting
    query += ' ORDER BY l.lecture_date DESC, l.start_time DESC';

    // Add pagination
    const offset = (page - 1) * limit;
    query += ` LIMIT $${paramCount++} OFFSET $${paramCount}`;
    params.push(limit, offset);

    const { rows } = await this.query(query, params);
    return rows;
  }

  /**
   * Get a single lecture with all details
   * @param {number} lectureId - The ID of the lecture
   * @returns {Promise<Object|null>} Lecture with details or null if not found
   */
  static async getLectureWithDetails(lectureId) {
    const query = `
      SELECT 
        l.*,
        b.name as batch_name,
        s.name as subject_name,
        t.name as topic_name,
        t.description as topic_description,
        CONCAT(DATE(l.lecture_date), ' ', l.start_time) as start_datetime,
        CONCAT(DATE(l.lecture_date), ' ', l.end_time) as end_datetime
      FROM "${this.tableName}" l
      JOIN "Batch" b ON l.batch_id = b.batch_id
      JOIN "Subject" s ON l.subject_id = s.subject_id
      LEFT JOIN "Topic" t ON l.topic_id = t.topic_id
      WHERE l.lecture_id = $1
    `;

    const { rows } = await this.query(query, [lectureId]);
    return rows[0] || null;
  }

  /**
   * Get lectures for a specific batch with pagination
   * @param {number} batchId - The ID of the batch
   * @param {Object} options - Pagination options
   * @param {number} options.page - Page number (1-based)
   * @param {number} options.limit - Number of items per page
   * @returns {Promise<Object>} Object containing lectures and pagination info
   */
  static async getLecturesByBatch(batchId, { page = 1, limit = 10 } = {}) {
    const offset = (page - 1) * limit;
    
    // Get lectures
    const query = `
      SELECT 
        l.*,
        s.name as subject_name,
        t.name as topic_name
      FROM "${this.tableName}" l
      JOIN "Subject" s ON l.subject_id = s.subject_id
      LEFT JOIN "Topic" t ON l.topic_id = t.topic_id
      WHERE l.batch_id = $1
      ORDER BY l.lecture_date DESC, l.start_time DESC
      LIMIT $2 OFFSET $3
    `;
    
    // Get total count for pagination
    const countQuery = 'SELECT COUNT(*) FROM "Lecture" WHERE batch_id = $1';
    
    const [lecturesResult, countResult] = await Promise.all([
      this.query(query, [batchId, limit, offset]),
      this.query(countQuery, [batchId])
    ]);
    
    const total = parseInt(countResult.rows[0].count, 10);
    const totalPages = Math.ceil(total / limit);
    
    return {
      data: lecturesResult.rows,
      pagination: {
        total,
        totalPages,
        currentPage: page,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    };
  }

  /**
   * Get upcoming lectures for a batch
   * @param {number} batchId - The ID of the batch
   * @param {number} limit - Maximum number of lectures to return
   * @returns {Promise<Array>} Array of upcoming lectures
   */
  static async getUpcomingLectures(batchId, limit = 5) {
    const query = `
      SELECT 
        l.*,
        s.name as subject_name,
        t.name as topic_name
      FROM "${this.tableName}" l
      JOIN "Subject" s ON l.subject_id = s.subject_id
      LEFT JOIN "Topic" t ON l.topic_id = t.topic_id
      WHERE l.batch_id = $1 
        AND (l.lecture_date > CURRENT_DATE 
             OR (l.lecture_date = CURRENT_DATE AND l.start_time > CURRENT_TIME))
        AND l.status = 'scheduled'
      ORDER BY l.lecture_date ASC, l.start_time ASC
      LIMIT $2
    `;
    
    const { rows } = await this.query(query, [batchId, limit]);
    return rows;
  }

  /**
   * Get lectures for a specific date range
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @param {number} [batchId] - Optional batch ID to filter by
   * @returns {Promise<Array>} Array of lectures in the date range
   */
  static async getLecturesByDateRange(startDate, endDate, batchId = null) {
    let query = `
      SELECT 
        l.*,
        b.name as batch_name,
        s.name as subject_name,
        t.name as topic_name
      FROM "${this.tableName}" l
      JOIN "Batch" b ON l.batch_id = b.batch_id
      JOIN "Subject" s ON l.subject_id = s.subject_id
      LEFT JOIN "Topic" t ON l.topic_id = t.topic_id
      WHERE l.lecture_date BETWEEN $1 AND $2
    `;
    
    const params = [startDate, endDate];
    
    if (batchId) {
      query += ' AND l.batch_id = $3';
      params.push(batchId);
    }
    
    query += ' ORDER BY l.lecture_date ASC, l.start_time ASC';
    
    const { rows } = await this.query(query, params);
    return rows;
  }

  /**
   * Check for scheduling conflicts
   * @param {Object} lectureData - Lecture data to check
   * @param {number} [excludeLectureId] - Optional lecture ID to exclude from conflict check
   * @returns {Promise<boolean>} True if there's a conflict, false otherwise
   */
  static async hasSchedulingConflict(lectureData, excludeLectureId = null) {
    const { batch_id, lecture_date, start_time, end_time } = lectureData;
    
    let query = `
      SELECT 1
      FROM "${this.tableName}"
      WHERE batch_id = $1
        AND lecture_date = $2
        AND (
          (start_time <= $3 AND end_time > $3) OR  -- New start time is during an existing lecture
          (start_time < $4 AND end_time >= $4) OR  -- New end time is during an existing lecture
          (start_time >= $3 AND end_time <= $4)    -- New lecture completely contains an existing lecture
        )
        AND status != 'cancelled'
    `;
    
    const params = [batch_id, lecture_date, start_time, end_time];
    
    if (excludeLectureId) {
      query += ' AND lecture_id != $5';
      params.push(excludeLectureId);
    }
    
    query += ' LIMIT 1';
    
    const { rows } = await this.query(query, params);
    return rows.length > 0;
  }
}

module.exports = Lecture;

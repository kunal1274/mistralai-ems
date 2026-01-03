const { validationResult } = require('express-validator');
const Topic = require('../models/Topic');
const { AppError } = require('../utils/AppError');

/**
 * @desc    Get all topics
 * @route   GET /api/topics
 * @access  Public
 */
const getAllTopics = async (req, res, next) => {
  try {
    const { subject_id, with_lecture_count } = req.query;
    
    let topics;
    if (with_lecture_count === 'true') {
      topics = await Topic.getWithLectureCount(subject_id);
    } else if (subject_id) {
      topics = await Topic.findBySubjectId(subject_id);
    } else {
      topics = await Topic.findAll();
    }
    
    res.json(topics);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search topics
 * @route   GET /api/topics/search
 * @access  Public
 */
const searchTopics = async (req, res, next) => {
  try {
    const { q } = req.query;
    
    if (!q || q.length < 2) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Search term must be at least 2 characters long' 
      });
    }
    
    const topics = await Topic.search(q);
    res.json(topics);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single topic
 * @route   GET /api/topics/:id
 * @access  Public
 */
const getTopicById = async (req, res, next) => {
  try {
    const topic = await Topic.getWithSubject(req.params.id);
    
    if (!topic) {
      return next(new AppError('Topic not found', 404));
    }
    
    res.json(topic);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a topic
 * @route   POST /api/topics
 * @access  Private/Admin
 */
const createTopic = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { subject_id, name, description } = req.body;
    
    // Check if topic with same name exists for this subject
    const existingTopic = await Topic.query(
      'SELECT * FROM "Topic" WHERE subject_id = $1 AND LOWER(name) = LOWER($2)',
      [subject_id, name]
    );
    
    if (existingTopic.rows.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'A topic with this name already exists for this subject'
      });
    }
    
    const newTopic = await Topic.create({
      subject_id,
      name,
      description
    });
    
    res.status(201).json(newTopic);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a topic
 * @route   PUT /api/topics/:id
 * @access  Private/Admin
 */
const updateTopic = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { id } = req.params;
    const { subject_id, name, description } = req.body;
    
    // Check if topic exists
    const existingTopic = await Topic.findById(id);
    if (!existingTopic) {
      return next(new AppError('Topic not found', 404));
    }
    
    // Check if another topic with the same name exists for this subject
    if (name && name !== existingTopic.name) {
      const duplicateTopic = await Topic.query(
        'SELECT * FROM "Topic" WHERE subject_id = $1 AND LOWER(name) = LOWER($2) AND topic_id != $3',
        [subject_id || existingTopic.subject_id, name, id]
      );
      
      if (duplicateTopic.rows.length > 0) {
        return res.status(400).json({
          status: 'error',
          message: 'Another topic with this name already exists for this subject'
        });
      }
    }
    
    const updatedTopic = await Topic.update(id, {
      subject_id: subject_id || existingTopic.subject_id,
      name: name || existingTopic.name,
      description: description !== undefined ? description : existingTopic.description
    });
    
    res.json(updatedTopic);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a topic
 * @route   DELETE /api/topics/:id
 * @access  Private/Admin
 */
const deleteTopic = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Check if topic exists
    const topic = await Topic.findById(id);
    if (!topic) {
      return next(new AppError('Topic not found', 404));
    }
    
    // Check if topic has any lectures
    const { rows } = await Topic.query(
      'SELECT COUNT(*) FROM "Lecture" WHERE topic_id = $1',
      [id]
    );
    
    if (parseInt(rows[0].count) > 0) {
      return res.status(400).json({ 
        status: 'error',
        message: 'Cannot delete topic with associated lectures. Please update or delete the lectures first.' 
      });
    }
    
    await Topic.delete(id);
    res.json({ status: 'success', message: 'Topic deleted successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get topics by subject
 * @route   GET /api/subjects/:subjectId/topics
 * @access  Public
 */
const getTopicsBySubject = async (req, res, next) => {
  try {
    const { subjectId } = req.params;
    const { with_lecture_count } = req.query;
    
    let topics;
    if (with_lecture_count === 'true') {
      topics = await Topic.getWithLectureCount(subjectId);
    } else {
      topics = await Topic.findBySubjectId(subjectId);
    }
    
    res.json(topics);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllTopics,
  searchTopics,
  getTopicById,
  createTopic,
  updateTopic,
  deleteTopic,
  getTopicsBySubject,
};

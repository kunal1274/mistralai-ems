const express = require('express');
const router = express.Router();
const { check, query } = require('express-validator');
const topicController = require('../controllers/topicController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// Validation middleware
const validateTopic = [
  check('subject_id', 'Subject ID is required').isInt({ min: 1 }),
  check('name', 'Name is required').trim().notEmpty(),
  check('description', 'Description is required').optional().trim(),
];

// @route   GET /api/topics
// @desc    Get all topics or filter by subject
// @access  Public
router.get(
  '/',
  [
    query('subject_id').optional().isInt({ min: 1 }),
    query('with_lecture_count').optional().isBoolean(),
  ],
  topicController.getAllTopics
);

// @route   GET /api/topics/search
// @desc    Search topics by name or description
// @access  Public
router.get(
  '/search',
  [query('q', 'Search query is required').trim().notEmpty()],
  topicController.searchTopics
);

// @route   GET /api/topics/:id
// @desc    Get a single topic by ID
// @access  Public
router.get('/:id(\\d+)', topicController.getTopicById);

// @route   POST /api/topics
// @desc    Create a new topic
// @access  Private/Admin
router.post('/', [auth, admin, ...validateTopic], topicController.createTopic);

// @route   PUT /api/topics/:id
// @desc    Update a topic
// @access  Private/Admin
router.put('/:id(\\d+)', [auth, admin, ...validateTopic], topicController.updateTopic);

// @route   DELETE /api/topics/:id
// @desc    Delete a topic
// @access  Private/Admin
router.delete('/:id(\\d+)', [auth, admin], topicController.deleteTopic);

// @route   GET /api/subjects/:subjectId/topics
// @desc    Get topics by subject ID
// @access  Public
router.get(
  '/subjects/:subjectId(\\d+)/topics',
  [
    param('subjectId').isInt({ min: 1 }),
    query('with_lecture_count').optional().isBoolean(),
  ],
  topicController.getTopicsBySubject
);

module.exports = router;

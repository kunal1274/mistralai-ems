const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const examController = require('../controllers/examController');
const auth = require('../middleware/auth');

// Validation middleware
const validateExam = [
  check('name', 'Name is required').not().isEmpty(),
  check('date', 'Please include a valid date').isISO8601(),
  check('type', 'Type is required').not().isEmpty(),
];

// @route   GET /api/exams
// @desc    Get all exams
// @access  Public
router.get('/', examController.getAllExams);

// @route   GET /api/exams/upcoming
// @desc    Get upcoming exams
// @access  Public
router.get('/upcoming', examController.getUpcomingExams);

// @route   GET /api/exams/type/:type
// @desc    Get exams by type
// @access  Public
router.get('/type/:type', examController.getExamsByType);

// @route   GET /api/exams/:id
// @desc    Get exam by ID
// @access  Public
router.get('/:id', examController.getExamById);

// @route   POST /api/exams
// @desc    Create a new exam
// @access  Private/Admin
router.post('/', [auth, ...validateExam], examController.createExam);

// @route   PUT /api/exams/:id
// @desc    Update an exam
// @access  Private/Admin
router.put('/:id', [auth, ...validateExam], examController.updateExam);

// @route   DELETE /api/exams/:id
// @desc    Delete an exam
// @access  Private/Admin
router.delete('/:id', auth, examController.deleteExam);

module.exports = router;

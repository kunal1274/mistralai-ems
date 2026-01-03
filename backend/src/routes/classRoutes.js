const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const classController = require('../controllers/classController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// Validation middleware
const validateClass = [
  check('name', 'Name is required').not().isEmpty().trim(),
  check('section', 'Section is required').not().isEmpty().trim(),
];

// @route   GET /api/classes
// @desc    Get all classes
// @access  Public
router.get('/', classController.getAllClasses);

// @route   GET /api/classes/with-student-count
// @desc    Get classes with student count
// @access  Public
router.get('/with-student-count', classController.getClassesWithStudentCount);

// @route   GET /api/classes/with-subjects
// @desc    Get classes with subjects
// @access  Public
router.get('/with-subjects', classController.getClassesWithSubjects);

// @route   GET /api/classes/:id
// @desc    Get class by ID
// @access  Public
router.get('/:id', classController.getClassById);

// @route   POST /api/classes
// @desc    Create a new class
// @access  Private/Admin
router.post('/', [auth, admin, ...validateClass], classController.createClass);

// @route   PUT /api/classes/:id
// @desc    Update a class
// @access  Private/Admin
router.put('/:id', [auth, admin, ...validateClass], classController.updateClass);

// @route   DELETE /api/classes/:id
// @desc    Delete a class
// @access  Private/Admin
router.delete('/:id', [auth, admin], classController.deleteClass);

module.exports = router;

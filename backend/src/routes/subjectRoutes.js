const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const subjectController = require('../controllers/subjectController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// Validation middleware
const validateSubject = [
  check('name', 'Name is required').not().isEmpty().trim(),
  check('description', 'Description is required').not().isEmpty().trim(),
];

// @route   GET /api/subjects
// @desc    Get all subjects
// @access  Public
router.get('/', subjectController.getAllSubjects);

// @route   GET /api/subjects/with-exam-count
// @desc    Get subjects with exam count
// @access  Public
router.get('/with-exam-count', subjectController.getSubjectsWithExamCount);

// @route   GET /api/subjects/search
// @desc    Search subjects
// @access  Public
router.get('/search', subjectController.searchSubjects);

// @route   GET /api/subjects/:id
// @desc    Get subject by ID
// @access  Public
router.get('/:id', subjectController.getSubjectById);

// @route   POST /api/subjects
// @desc    Create a new subject
// @access  Private/Admin
router.post('/', [auth, admin, ...validateSubject], subjectController.createSubject);

// @route   PUT /api/subjects/:id
// @desc    Update a subject
// @access  Private/Admin
router.put('/:id', [auth, admin, ...validateSubject], subjectController.updateSubject);

// @route   DELETE /api/subjects/:id
// @desc    Delete a subject
// @access  Private/Admin
router.delete('/:id', [auth, admin], subjectController.deleteSubject);

module.exports = router;

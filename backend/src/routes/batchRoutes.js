const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const batchController = require('../controllers/batchController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// Validation middleware
const validateBatch = [
  check('name', 'Name is required').not().isEmpty().trim(),
  check('start_date', 'Start date is required').isISO8601().toDate(),
  check('end_date', 'End date is required').isISO8601().toDate(),
  check('description', 'Description is required').optional().trim(),
];

// @route   GET /api/batches
// @desc    Get all batches
// @access  Public
router.get('/', batchController.getAllBatches);

// @route   GET /api/batches/active
// @desc    Get active batches
// @access  Public
router.get('/active', batchController.getActiveBatches);

// @route   GET /api/batches/with-lecture-count
// @desc    Get batches with lecture count
// @access  Public
router.get('/with-lecture-count', batchController.getBatchesWithLectureCount);

// @route   GET /api/batches/by-subject/:subjectId
// @desc    Get batches by subject
// @access  Public
router.get('/by-subject/:subjectId', batchController.getBatchesBySubject);

// @route   GET /api/batches/:id
// @desc    Get batch by ID
// @access  Public
router.get('/:id', batchController.getBatchById);

// @route   POST /api/batches
// @desc    Create a new batch
// @access  Private/Admin
router.post('/', [auth, admin, ...validateBatch], batchController.createBatch);

// @route   PUT /api/batches/:id
// @desc    Update a batch
// @access  Private/Admin
router.put('/:id', [auth, admin, ...validateBatch], batchController.updateBatch);

// @route   DELETE /api/batches/:id
// @desc    Delete a batch
// @access  Private/Admin
router.delete('/:id', [auth, admin], batchController.deleteBatch);

module.exports = router;

const express = require('express');
const router = express.Router();
const { check, param, query } = require('express-validator');
const lectureController = require('../controllers/lectureController');
const auth = require('../middleware/auth');
const { isInstructor, isAdmin } = require('../middleware/roles');

// Validation middleware
const validateLecture = [
  check('batch_id', 'Batch ID is required').isInt({ min: 1 }),
  check('subject_id', 'Subject ID is required').isInt({ min: 1 }),
  check('topic_id', 'Topic ID must be a positive integer or null')
    .optional({ nullable: true })
    .isInt({ min: 1 }),
  check('title', 'Title is required').trim().notEmpty(),
  check('description', 'Description is required').optional().trim(),
  check('lecture_date', 'Valid lecture date is required (YYYY-MM-DD)').isDate(),
  check('start_time', 'Valid start time is required (HH:MM:SS)').matches(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/),
  check('end_time', 'Valid end time is required (HH:MM:SS)').matches(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/),
  check('status', 'Status must be one of: scheduled, completed, cancelled')
    .optional()
    .isIn(['scheduled', 'completed', 'cancelled'])
];

const validateStatusUpdate = [
  check('status', 'Status is required and must be one of: scheduled, completed, cancelled')
    .isIn(['scheduled', 'completed', 'cancelled'])
];

// @route   GET /api/lectures
// @desc    Get all lectures with optional filters
// @access  Public
router.get(
  '/',
  [
    query('batch_id').optional().isInt({ min: 1 }),
    query('subject_id').optional().isInt({ min: 1 }),
    query('topic_id').optional().isInt({ min: 1 }),
    query('start_date').optional().isDate(),
    query('end_date').optional().isDate(),
    query('status').optional().isIn(['scheduled', 'completed', 'cancelled']),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 })
  ],
  lectureController.getAllLectures
);

// @route   GET /api/lectures/schedule
// @desc    Get lectures for a specific date range
// @access  Public
router.get(
  '/schedule',
  [
    query('start_date', 'Start date is required (YYYY-MM-DD)').isDate(),
    query('end_date', 'End date is required (YYYY-MM-DD)').isDate(),
    query('batch_id').optional().isInt({ min: 1 })
  ],
  lectureController.getLectureSchedule
);

// @route   GET /api/lectures/:id
// @desc    Get a single lecture by ID
// @access  Public
router.get(
  '/:id(\\d+)',
  [param('id').isInt({ min: 1 })],
  lectureController.getLectureById
);

// @route   POST /api/lectures
// @desc    Create a new lecture
// @access  Private/Instructor
router.post(
  '/',
  [auth, isInstructor, ...validateLecture],
  lectureController.createLecture
);

// @route   PUT /api/lectures/:id
// @desc    Update a lecture
// @access  Private/Instructor
router.put(
  '/:id(\\d+)',
  [
    auth, 
    isInstructor,
    param('id').isInt({ min: 1 }),
    ...validateLecture
  ],
  lectureController.updateLecture
);

// @route   PATCH /api/lectures/:id/status
// @desc    Update lecture status
// @access  Private/Instructor
router.patch(
  '/:id(\\d+)/status',
  [
    auth,
    isInstructor,
    param('id').isInt({ min: 1 }),
    ...validateStatusUpdate
  ],
  lectureController.updateLectureStatus
);

// @route   DELETE /api/lectures/:id
// @desc    Delete a lecture
// @access  Private/Instructor
router.delete(
  '/:id(\\d+)',
  [auth, isInstructor, param('id').isInt({ min: 1 })],
  lectureController.deleteLecture
);

// @route   GET /api/batches/:batchId/lectures/upcoming
// @desc    Get upcoming lectures for a batch
// @access  Public
router.get(
  '/batches/:batchId/lectures/upcoming',
  [
    param('batchId').isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 50 })
  ],
  lectureController.getUpcomingLecturesForBatch
);

// @route   GET /api/batches/:batchId/lectures
// @desc    Get all lectures for a batch with pagination
// @access  Public
router.get(
  '/batches/:batchId/lectures',
  [
    param('batchId').isInt({ min: 1 }),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 })
  ],
  async (req, res, next) => {
    // This is a simplified version - in a real app, you'd have a separate controller method
    try {
      const { batchId } = req.params;
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 10;
      
      const result = await Lecture.getLecturesWithDetails({
        batch_id: batchId,
        page,
        limit
      });
      
      res.json({
        status: 'success',
        data: result.data,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;

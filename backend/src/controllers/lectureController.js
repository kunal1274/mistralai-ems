const { validationResult, query } = require('express-validator');
const Lecture = require('../models/Lecture');
const { AppError } = require('../utils/AppError');

/**
 * @desc    Get all lectures with optional filters
 * @route   GET /api/lectures
 * @access  Public
 */
const getAllLectures = async (req, res, next) => {
  try {
    const { 
      batch_id, 
      subject_id, 
      topic_id, 
      start_date, 
      end_date,
      status,
      page = 1,
      limit = 10
    } = req.query;

    const lectures = await Lecture.getLecturesWithDetails({
      batch_id,
      subject_id,
      topic_id,
      start_date,
      end_date,
      status,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10)
    });

    res.json({
      status: 'success',
      data: lectures
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single lecture by ID
 * @route   GET /api/lectures/:id
 * @access  Public
 */
const getLectureById = async (req, res, next) => {
  try {
    const lecture = await Lecture.getLectureWithDetails(req.params.id);
    
    if (!lecture) {
      return next(new AppError('Lecture not found', 404));
    }
    
    res.json({
      status: 'success',
      data: lecture
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new lecture
 * @route   POST /api/lectures
 * @access  Private/Instructor
 */
const createLecture = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { 
      batch_id, 
      subject_id, 
      topic_id, 
      title, 
      description, 
      lecture_date, 
      start_time, 
      end_time,
      status = 'scheduled'
    } = req.body;

    // Check for scheduling conflicts
    const hasConflict = await Lecture.hasSchedulingConflict({
      batch_id,
      lecture_date,
      start_time,
      end_time
    });

    if (hasConflict) {
      return res.status(400).json({
        status: 'error',
        message: 'There is a scheduling conflict with another lecture'
      });
    }

    const newLecture = await Lecture.create({
      batch_id,
      subject_id,
      topic_id: topic_id || null,
      title,
      description,
      lecture_date,
      start_time,
      end_time,
      status
    });

    res.status(201).json({
      status: 'success',
      data: newLecture
    });
  } catch (error) {
    if (error.code === '23503') { // Foreign key violation
      return res.status(400).json({
        status: 'error',
        message: 'Invalid batch, subject, or topic ID'
      });
    }
    next(error);
  }
};

/**
 * @desc    Update a lecture
 * @route   PUT /api/lectures/:id
 * @access  Private/Instructor
 */
const updateLecture = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { id } = req.params;
    const {
      batch_id,
      subject_id,
      topic_id,
      title,
      description,
      lecture_date,
      start_time,
      end_time,
      status
    } = req.body;

    // Check if lecture exists
    const existingLecture = await Lecture.findById(id);
    if (!existingLecture) {
      return next(new AppError('Lecture not found', 404));
    }

    // Check for scheduling conflicts, excluding the current lecture
    const hasConflict = await Lecture.hasSchedulingConflict(
      {
        batch_id: batch_id || existingLecture.batch_id,
        lecture_date: lecture_date || existingLecture.lecture_date,
        start_time: start_time || existingLecture.start_time,
        end_time: end_time || existingLecture.end_time
      },
      id
    );

    if (hasConflict) {
      return res.status(400).json({
        status: 'error',
        message: 'There is a scheduling conflict with another lecture'
      });
    }

    const updatedLecture = await Lecture.update(id, {
      batch_id: batch_id || existingLecture.batch_id,
      subject_id: subject_id || existingLecture.subject_id,
      topic_id: topic_id !== undefined ? (topic_id || null) : existingLecture.topic_id,
      title: title || existingLecture.title,
      description: description !== undefined ? description : existingLecture.description,
      lecture_date: lecture_date || existingLecture.lecture_date,
      start_time: start_time || existingLecture.start_time,
      end_time: end_time || existingLecture.end_time,
      status: status || existingLecture.status
    });

    res.json({
      status: 'success',
      data: updatedLecture
    });
  } catch (error) {
    if (error.code === '23503') { // Foreign key violation
      return res.status(400).json({
        status: 'error',
        message: 'Invalid batch, subject, or topic ID'
      });
    }
    next(error);
  }
};

/**
 * @desc    Delete a lecture
 * @route   DELETE /api/lectures/:id
 * @access  Private/Instructor
 */
const deleteLecture = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Check if lecture exists
    const lecture = await Lecture.findById(id);
    if (!lecture) {
      return next(new AppError('Lecture not found', 404));
    }
    
    // Optional: Add logic to prevent deletion of past lectures
    const today = new Date();
    const lectureDate = new Date(lecture.lecture_date);
    
    if (lectureDate < today) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot delete past lectures'
      });
    }
    
    await Lecture.delete(id);
    
    res.json({
      status: 'success',
      message: 'Lecture deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get upcoming lectures for a batch
 * @route   GET /api/batches/:batchId/lectures/upcoming
 * @access  Public
 */
const getUpcomingLecturesForBatch = async (req, res, next) => {
  try {
    const { batchId } = req.params;
    const { limit = 5 } = req.query;
    
    const lectures = await Lecture.getUpcomingLectures(batchId, parseInt(limit, 10));
    
    res.json({
      status: 'success',
      data: lectures
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get lectures for a specific date range
 * @route   GET /api/lectures/schedule
 * @access  Public
 */
const getLectureSchedule = async (req, res, next) => {
  try {
    const { 
      start_date, 
      end_date,
      batch_id 
    } = req.query;
    
    if (!start_date || !end_date) {
      return res.status(400).json({
        status: 'error',
        message: 'start_date and end_date are required'
      });
    }
    
    const lectures = await Lecture.getLecturesByDateRange(
      start_date, 
      end_date,
      batch_id
    );
    
    res.json({
      status: 'success',
      data: lectures
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update lecture status
 * @route   PATCH /api/lectures/:id/status
 * @access  Private/Instructor
 */
const updateLectureStatus = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { id } = req.params;
    const { status } = req.body;
    
    // Check if lecture exists
    const lecture = await Lecture.findById(id);
    if (!lecture) {
      return next(new AppError('Lecture not found', 404));
    }
    
    // Validate status transition
    const validTransitions = {
      'scheduled': ['completed', 'cancelled'],
      'completed': [],
      'cancelled': []
    };
    
    if (lecture.status !== status) {
      if (!validTransitions[lecture.status] || 
          !validTransitions[lecture.status].includes(status)) {
        return res.status(400).json({
          status: 'error',
          message: `Invalid status transition from ${lecture.status} to ${status}`
        });
      }
    }
    
    const updatedLecture = await Lecture.update(id, { status });
    
    res.json({
      status: 'success',
      data: updatedLecture
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllLectures,
  getLectureById,
  createLecture,
  updateLecture,
  deleteLecture,
  getUpcomingLecturesForBatch,
  getLectureSchedule,
  updateLectureStatus
};

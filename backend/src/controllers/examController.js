const Exam = require('../models/Exam');
const { validationResult } = require('express-validator');

// @desc    Get all exams
// @route   GET /api/exams
// @access  Public
const getAllExams = async (req, res, next) => {
  try {
    const exams = await Exam.findAll();
    res.json(exams);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single exam
// @route   GET /api/exams/:id
// @access  Public
const getExamById = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    res.json(exam);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new exam
// @route   POST /api/exams
// @access  Private/Admin
const createExam = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const exam = await Exam.create(req.body);
    res.status(201).json(exam);
  } catch (error) {
    next(error);
  }
};

// @desc    Update an exam
// @route   PUT /api/exams/:id
// @access  Private/Admin
const updateExam = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const exam = await Exam.update(req.params.id, req.body);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    res.json(exam);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an exam
// @route   DELETE /api/exams/:id
// @access  Private/Admin
const deleteExam = async (req, res, next) => {
  try {
    const deleted = await Exam.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    res.json({ message: 'Exam removed' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get upcoming exams
// @route   GET /api/exams/upcoming
// @access  Public
const getUpcomingExams = async (req, res, next) => {
  try {
    const exams = await Exam.findUpcoming();
    res.json(exams);
  } catch (error) {
    next(error);
  }
};

// @desc    Get exams by type
// @route   GET /api/exams/type/:type
// @access  Public
const getExamsByType = async (req, res, next) => {
  try {
    const exams = await Exam.findByType(req.params.type);
    res.json(exams);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllExams,
  getExamById,
  createExam,
  updateExam,
  deleteExam,
  getUpcomingExams,
  getExamsByType,
};

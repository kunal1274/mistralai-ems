const Subject = require('../models/Subject');
const { validationResult } = require('express-validator');

// @desc    Get all subjects
// @route   GET /api/subjects
// @access  Public
const getAllSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.findAll();
    res.json(subjects);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single subject
// @route   GET /api/subjects/:id
// @access  Public
const getSubjectById = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }
    res.json(subject);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a subject
// @route   POST /api/subjects
// @access  Private/Admin
const createSubject = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    // Check if subject with same name already exists
    const existingSubject = await Subject.findByName(req.body.name);
    if (existingSubject) {
      return res.status(400).json({ message: 'Subject with this name already exists' });
    }

    const subject = await Subject.create(req.body);
    res.status(201).json(subject);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a subject
// @route   PUT /api/subjects/:id
// @access  Private/Admin
const updateSubject = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    // Check if subject exists
    const existingSubject = await Subject.findById(req.params.id);
    if (!existingSubject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    // Check if another subject with the same name exists
    if (req.body.name) {
      const subjectWithSameName = await Subject.findByName(req.body.name);
      if (subjectWithSameName && subjectWithSameName.subject_id !== parseInt(req.params.id)) {
        return res.status(400).json({ message: 'Another subject with this name already exists' });
      }
    }

    const updatedSubject = await Subject.update(req.params.id, req.body);
    res.json(updatedSubject);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a subject
// @route   DELETE /api/subjects/:id
// @access  Private/Admin
const deleteSubject = async (req, res, next) => {
  try {
    // Check if subject exists
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    // Check if subject is being used in other tables
    // Add checks for dependencies before deletion

    await Subject.delete(req.params.id);
    res.json({ message: 'Subject removed' });
  } catch (error) {
    next(error);
  }
};

// @desc    Search subjects
// @route   GET /api/subjects/search
// @access  Public
const searchSubjects = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }
    
    const results = await Subject.search(q);
    res.json(results);
  } catch (error) {
    next(error);
  }
};

// @desc    Get subjects with exam count
// @route   GET /api/subjects/with-exam-count
// @access  Public
const getSubjectsWithExamCount = async (req, res, next) => {
  try {
    const subjects = await Subject.getSubjectsWithExamCount();
    res.json(subjects);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
  searchSubjects,
  getSubjectsWithExamCount,
};

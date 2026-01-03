const Class = require('../models/Class');
const { validationResult } = require('express-validator');

// @desc    Get all classes
// @route   GET /api/classes
// @access  Public
const getAllClasses = async (req, res, next) => {
  try {
    const classes = await Class.findAll();
    res.json(classes);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single class
// @route   GET /api/classes/:id
// @access  Public
const getClassById = async (req, res, next) => {
  try {
    const classData = await Class.findById(req.params.id);
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }
    res.json(classData);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a class
// @route   POST /api/classes
// @access  Private/Admin
const createClass = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { name, section } = req.body;
    
    // Check if class with same name and section already exists
    const existingClass = await Class.findByNameAndSection(name, section);
    if (existingClass) {
      return res.status(400).json({ message: 'Class with this name and section already exists' });
    }

    const newClass = await Class.create(req.body);
    res.status(201).json(newClass);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a class
// @route   PUT /api/classes/:id
// @access  Private/Admin
const updateClass = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { name, section } = req.body;
    
    // Check if class exists
    const existingClass = await Class.findById(req.params.id);
    if (!existingClass) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check if another class with the same name and section exists
    const duplicateClass = await Class.findByNameAndSection(name, section);
    if (duplicateClass && duplicateClass.class_id !== parseInt(req.params.id)) {
      return res.status(400).json({ message: 'Another class with this name and section already exists' });
    }

    const updatedClass = await Class.update(req.params.id, req.body);
    res.json(updatedClass);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a class
// @route   DELETE /api/classes/:id
// @access  Private/Admin
const deleteClass = async (req, res, next) => {
  try {
    // Check if class exists
    const classData = await Class.findById(req.params.id);
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check if class has students
    const { rows } = await Class.query(
      'SELECT COUNT(*) FROM Student WHERE class_id = $1',
      [req.params.id]
    );
    
    if (parseInt(rows[0].count) > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete class with students. Please remove all students first.' 
      });
    }

    await Class.delete(req.params.id);
    res.json({ message: 'Class removed' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get classes with student count
// @route   GET /api/classes/with-student-count
// @access  Public
const getClassesWithStudentCount = async (req, res, next) => {
  try {
    const classes = await Class.getClassesWithStudentCount();
    res.json(classes);
  } catch (error) {
    next(error);
  }
};

// @desc    Get classes with subjects
// @route   GET /api/classes/with-subjects
// @access  Public
const getClassesWithSubjects = async (req, res, next) => {
  try {
    const classes = await Class.getClassesWithSubjects();
    res.json(classes);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllClasses,
  getClassById,
  createClass,
  updateClass,
  deleteClass,
  getClassesWithStudentCount,
  getClassesWithSubjects,
};

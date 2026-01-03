const Batch = require('../models/Batch');
const { validationResult } = require('express-validator');

// @desc    Get all batches
// @route   GET /api/batches
// @access  Public
const getAllBatches = async (req, res, next) => {
  try {
    const batches = await Batch.findAll();
    res.json(batches);
  } catch (error) {
    next(error);
  }
};

// @desc    Get active batches
// @route   GET /api/batches/active
// @access  Public
const getActiveBatches = async (req, res, next) => {
  try {
    const batches = await Batch.getActiveBatches();
    res.json(batches);
  } catch (error) {
    next(error);
  }
};

// @desc    Get batch by ID
// @route   GET /api/batches/:id
// @access  Public
const getBatchById = async (req, res, next) => {
  try {
    const batch = await Batch.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({ message: 'Batch not found' });
    }
    res.json(batch);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a batch
// @route   POST /api/batches
// @access  Private/Admin
const createBatch = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { name } = req.body;
    
    // Check if batch with same name already exists
    const existingBatch = await Batch.findByName(name);
    if (existingBatch) {
      return res.status(400).json({ message: 'Batch with this name already exists' });
    }

    const newBatch = await Batch.create({
      ...req.body,
      start_date: new Date(req.body.start_date),
      end_date: new Date(req.body.end_date)
    });
    
    res.status(201).json(newBatch);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a batch
// @route   PUT /api/batches/:id
// @access  Private/Admin
const updateBatch = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { name } = req.body;
    
    // Check if batch exists
    const existingBatch = await Batch.findById(req.params.id);
    if (!existingBatch) {
      return res.status(404).json({ message: 'Batch not found' });
    }

    // Check if another batch with the same name exists
    if (name && name !== existingBatch.name) {
      const batchWithSameName = await Batch.findByName(name);
      if (batchWithSameName) {
        return res.status(400).json({ message: 'Another batch with this name already exists' });
      }
    }

    const updates = { ...req.body };
    if (updates.start_date) updates.start_date = new Date(updates.start_date);
    if (updates.end_date) updates.end_date = new Date(updates.end_date);

    const updatedBatch = await Batch.update(req.params.id, updates);
    res.json(updatedBatch);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a batch
// @route   DELETE /api/batches/:id
// @access  Private/Admin
const deleteBatch = async (req, res, next) => {
  try {
    // Check if batch exists
    const batch = await Batch.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({ message: 'Batch not found' });
    }

    // Check if batch has any lectures
    const { rows } = await Batch.query(
      'SELECT COUNT(*) FROM Lecture WHERE batch_id = $1',
      [req.params.id]
    );
    
    if (parseInt(rows[0].count) > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete batch with lectures. Please delete all lectures first.' 
      });
    }

    await Batch.delete(req.params.id);
    res.json({ message: 'Batch removed' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get batches with lecture count
// @route   GET /api/batches/with-lecture-count
// @access  Public
const getBatchesWithLectureCount = async (req, res, next) => {
  try {
    const batches = await Batch.getBatchesWithLectureCount();
    res.json(batches);
  } catch (error) {
    next(error);
  }
};

// @desc    Get batches by subject
// @route   GET /api/batches/by-subject/:subjectId
// @access  Public
const getBatchesBySubject = async (req, res, next) => {
  try {
    const batches = await Batch.getBatchesBySubject(req.params.subjectId);
    res.json(batches);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllBatches,
  getActiveBatches,
  getBatchById,
  createBatch,
  updateBatch,
  deleteBatch,
  getBatchesWithLectureCount,
  getBatchesBySubject,
};

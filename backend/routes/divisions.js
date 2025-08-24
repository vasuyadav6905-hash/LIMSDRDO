const express = require('express');
const Division = require('../models/Division');
const { authenticateToken, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all divisions
router.get('/', async (req, res) => {
  try {
    const divisions = await Division.find()
      .populate('parent', 'name code')
      .populate('head', 'fullName email')
      .populate('members', 'fullName email role');
    
    res.json(divisions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching divisions', error: error.message });
  }
});

// Get division by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const division = await Division.findById(req.params.id)
      .populate('parent', 'name code')
      .populate('head', 'fullName email')
      .populate('members', 'fullName email role');
    
    if (!division) {
      return res.status(404).json({ message: 'Division not found' });
    }
    
    res.json(division);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching division', error: error.message });
  }
});

// Create new division
router.post('/', authenticateToken, (req, res, next) => {
  // Debug log: print user info and role
  console.log('DEBUG: req.user in POST /api/divisions:', req.user);
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required (debug)' });
  }
  if (!['admin', 'staff'].includes(req.user.role)) {
    return res.status(403).json({ error: `Insufficient permissions (debug). User role: ${req.user.role}` });
  }
  next();
}, async (req, res) => {
  try {
    const division = new Division(req.body);
    await division.save();
    res.status(201).json(division);
  } catch (error) {
    console.error('Error creating division:', error);
    res.status(400).json({ message: 'Error creating division', error: error.message });
  }
});

// Update division
router.put('/:id', authenticateToken, authorize(['admin', 'staff']), async (req, res) => {
  try {
    const division = await Division.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!division) {
      return res.status(404).json({ message: 'Division not found' });
    }
    
    res.json(division);
  } catch (error) {
    res.status(400).json({ message: 'Error updating division', error: error.message });
  }
});

// Delete division
router.delete('/:id', authenticateToken, authorize(['admin']), async (req, res) => {
  try {
    const division = await Division.findByIdAndDelete(req.params.id);
    
    if (!division) {
      return res.status(404).json({ message: 'Division not found' });
    }
    
    res.json({ message: 'Division deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting division', error: error.message });
  }
});

module.exports = router; 
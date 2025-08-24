const express = require('express');
const Assignment = require('../models/Assignment');
const Asset = require('../models/Asset');
const User = require('../models/User');
const { authenticateToken, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all assignments
router.get('/', authenticateToken, async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .populate('asset', 'assetId name type serialNumber')
      .populate('assignedTo', 'fullName email employeeId')
      .populate('assignedBy', 'fullName email')
      .populate('transferTo', 'fullName email employeeId');
    
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching assignments', error: error.message });
  }
});

// Get assignment by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('asset', 'assetId name type serialNumber')
      .populate('assignedTo', 'fullName email employeeId')
      .populate('assignedBy', 'fullName email')
      .populate('transferTo', 'fullName email employeeId');
    
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    
    res.json(assignment);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching assignment', error: error.message });
  }
});

// Create new assignment
router.post('/', authenticateToken, authorize(['admin', 'staff']), async (req, res) => {
  try {
    const { assetId, assignedToId, notes } = req.body;
    
    // Check if asset exists and is available
    const asset = await Asset.findById(assetId);
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }
    
    if (asset.status !== 'Unassigned') {
      return res.status(400).json({ message: 'Asset is not available for assignment' });
    }
    
    // Check if user exists
    const user = await User.findById(assignedToId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Create assignment
    const assignment = new Assignment({
      asset: assetId,
      assignedTo: assignedToId,
      assignedBy: req.user.id,
      assignmentDate: new Date(),
      status: 'Active',
      notes
    });
    
    await assignment.save();
    
    // Update asset status
    asset.status = 'Assigned';
    asset.assignedTo = assignedToId;
    await asset.save();
    
    res.status(201).json(assignment);
  } catch (error) {
    res.status(400).json({ message: 'Error creating assignment', error: error.message });
  }
});

// Update assignment (return asset)
router.put('/:id/return', authenticateToken, authorize(['admin', 'staff']), async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    
    if (assignment.status !== 'Active') {
      return res.status(400).json({ message: 'Assignment is not active' });
    }
    
    // Update assignment
    assignment.status = 'Returned';
    assignment.returnDate = new Date();
    assignment.notes = req.body.notes || assignment.notes;
    await assignment.save();
    
    // Update asset status
    const asset = await Asset.findById(assignment.asset);
    if (asset) {
      asset.status = 'Unassigned';
      asset.assignedTo = null;
      await asset.save();
    }
    
    res.json(assignment);
  } catch (error) {
    res.status(400).json({ message: 'Error returning asset', error: error.message });
  }
});

// Transfer assignment
router.put('/:id/transfer', authenticateToken, authorize(['admin', 'staff']), async (req, res) => {
  try {
    const { transferToId, notes } = req.body;
    
    const assignment = await Assignment.findById(req.params.id);
    
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    
    if (assignment.status !== 'Active') {
      return res.status(400).json({ message: 'Assignment is not active' });
    }
    
    // Check if new user exists
    const newUser = await User.findById(transferToId);
    if (!newUser) {
      return res.status(404).json({ message: 'Transfer user not found' });
    }
    
    // Update assignment
    assignment.transferTo = transferToId;
    assignment.transferDate = new Date();
    assignment.notes = notes || assignment.notes;
    await assignment.save();
    
    // Update asset assignment
    const asset = await Asset.findById(assignment.asset);
    if (asset) {
      asset.assignedTo = transferToId;
      await asset.save();
    }
    
    res.json(assignment);
  } catch (error) {
    res.status(400).json({ message: 'Error transferring assignment', error: error.message });
  }
});

module.exports = router; 
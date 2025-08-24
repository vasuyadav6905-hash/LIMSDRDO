const express = require('express');
const AMC = require('../models/AMC');
const { authenticateToken, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all AMC tickets
router.get('/', authenticateToken, async (req, res) => {
  try {
    const tickets = await AMC.find({ isActive: true })
      .populate('asset raisedBy assignedTo')
      .sort({ createdAt: -1 });

    res.json({ tickets });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create AMC ticket
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      assetId,
      title,
      description,
      type,
      priority,
      amcProvider,
      contractNumber,
      scheduledDate
    } = req.body;

    const ticketId = `AMC-${Date.now()}`;

    const ticket = new AMC({
      ticketId,
      asset: assetId,
      title,
      description,
      type,
      priority,
      raisedBy: req.user._id,
      amcProvider,
      contractNumber,
      scheduledDate
    });

    await ticket.save();

    res.status(201).json({
      message: 'AMC ticket created successfully',
      ticket
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update AMC ticket status
router.put('/:id/status', authenticateToken, authorize('admin', 'staff'), async (req, res) => {
  try {
    const { status, workDone, actualCost, completedDate } = req.body;

    const ticket = await AMC.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ error: 'AMC ticket not found' });
    }

    ticket.status = status;
    if (workDone) ticket.workDone = workDone;
    if (actualCost !== undefined) ticket.actualCost = actualCost;
    if (completedDate) ticket.completedDate = completedDate;

    await ticket.save();

    res.json({
      message: 'AMC ticket updated successfully',
      ticket
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 
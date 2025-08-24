const express = require('express');
const Asset = require('../models/Asset');
const { authenticateToken, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all assets
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { status, type, assignedTo, search } = req.query;
    
    const query = { isActive: true };
    
    if (status) query.status = status;
    if (type) query.type = type;
    if (assignedTo) query.assignedTo = assignedTo;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { assetId: { $regex: search, $options: 'i' } },
        { serialNumber: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { model: { $regex: search, $options: 'i' } }
      ];
    }

    const assets = await Asset.find(query)
      .populate('assignedTo assignedDivision assignedProject')
      .sort({ createdAt: -1 });

    res.json({ assets });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get asset by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id)
      .populate('assignedTo assignedDivision assignedProject');

    if (!asset) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    res.json({ asset });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create asset
router.post('/', authenticateToken, authorize('admin', 'staff'), async (req, res) => {
  try {
    const {
      assetId,
      name,
      type,
      brand,
      model,
      serialNumber,
      specifications,
      purchaseDate,
      purchasePrice,
      warrantyExpiry,
      amcExpiry,
      amcProvider,
      amcContractNumber,
      location
    } = req.body;

    const existingAsset = await Asset.findOne({
      $or: [{ assetId }, { serialNumber }]
    });

    if (existingAsset) {
      return res.status(400).json({ error: 'Asset with this ID or serial number already exists' });
    }

    const asset = new Asset({
      assetId,
      name,
      type,
      brand,
      model,
      serialNumber,
      specifications,
      purchaseDate,
      purchasePrice,
      warrantyExpiry,
      amcExpiry,
      amcProvider,
      amcContractNumber,
      location
    });

    await asset.save();

    res.status(201).json({
      message: 'Asset created successfully',
      asset
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update asset
router.put('/:id', authenticateToken, authorize('admin', 'staff'), async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    const updateFields = [
      'name', 'type', 'brand', 'model', 'specifications', 'purchaseDate',
      'purchasePrice', 'warrantyExpiry', 'amcExpiry', 'amcProvider',
      'amcContractNumber', 'location', 'condition', 'notes', 'tags'
    ];

    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        asset[field] = req.body[field];
      }
    });

    await asset.save();

    res.json({
      message: 'Asset updated successfully',
      asset
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete asset (soft delete)
router.delete('/:id', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    asset.isActive = false;
    await asset.save();

    res.json({ message: 'Asset deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get assets needing attention
router.get('/attention/needed', authenticateToken, async (req, res) => {
  try {
    const assets = await Asset.find({ isActive: true })
      .populate('assignedTo assignedDivision')
      .sort({ warrantyExpiry: 1 });

    const assetsNeedingAttention = assets.filter(asset => asset.needsAttention());

    res.json({ assets: assetsNeedingAttention });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get asset statistics
router.get('/stats/overview', authenticateToken, async (req, res) => {
  try {
    const totalAssets = await Asset.countDocuments({ isActive: true });
    const assignedAssets = await Asset.countDocuments({ isActive: true, status: 'assigned' });
    const unassignedAssets = await Asset.countDocuments({ isActive: true, status: 'unassigned' });
    const inRepairAssets = await Asset.countDocuments({ isActive: true, status: 'in_repair' });

    const assetsNeedingAttention = await Asset.find({ isActive: true })
      .then(assets => assets.filter(asset => asset.needsAttention()).length);

    res.json({
      totalAssets,
      assignedAssets,
      unassignedAssets,
      inRepairAssets,
      assetsNeedingAttention
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 
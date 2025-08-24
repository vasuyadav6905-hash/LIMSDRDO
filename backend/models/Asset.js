const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
  assetId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: ['laptop', 'desktop', 'server', 'router', 'switch', 'printer', 'scanner', 'nas', 'workstation', 'tablet', 'mobile', 'other']
  },
  brand: {
    type: String,
    required: true,
    trim: true
  },
  model: {
    type: String,
    required: true,
    trim: true
  },
  serialNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  specifications: {
    processor: String,
    ram: String,
    storage: String,
    graphics: String,
    os: String,
    other: String
  },
  purchaseDate: {
    type: Date,
    required: true
  },
  purchasePrice: {
    type: Number,
    required: true
  },
  warrantyExpiry: {
    type: Date,
    required: true
  },
  amcExpiry: {
    type: Date
  },
  amcProvider: {
    type: String,
    trim: true
  },
  amcContractNumber: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['assigned', 'unassigned', 'in_repair', 'in_amc', 'retired', 'lost'],
    default: 'unassigned'
  },
  location: {
    type: String,
    trim: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedDivision: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Division'
  },
  assignedProject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Division'
  },
  assignedDate: {
    type: Date
  },
  condition: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor'],
    default: 'good'
  },
  notes: {
    type: String,
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  images: [{
    type: String
  }],
  documents: [{
    name: String,
    url: String,
    type: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  lastMaintenance: {
    type: Date
  },
  nextMaintenance: {
    type: Date
  }
}, {
  timestamps: true
});

// Index for better query performance
assetSchema.index({ 
  assetId: 1, 
  serialNumber: 1, 
  type: 1, 
  status: 1, 
  assignedTo: 1, 
  assignedDivision: 1 
});

// Virtual for warranty status
assetSchema.virtual('warrantyStatus').get(function() {
  if (!this.warrantyExpiry) return 'unknown';
  const now = new Date();
  const daysUntilExpiry = Math.ceil((this.warrantyExpiry - now) / (1000 * 60 * 60 * 24));
  
  if (daysUntilExpiry < 0) return 'expired';
  if (daysUntilExpiry <= 30) return 'expiring_soon';
  return 'active';
});

// Virtual for AMC status
assetSchema.virtual('amcStatus').get(function() {
  if (!this.amcExpiry) return 'no_amc';
  const now = new Date();
  const daysUntilExpiry = Math.ceil((this.amcExpiry - now) / (1000 * 60 * 60 * 24));
  
  if (daysUntilExpiry < 0) return 'expired';
  if (daysUntilExpiry <= 30) return 'expiring_soon';
  return 'active';
});

// Virtual for age
assetSchema.virtual('age').get(function() {
  const now = new Date();
  const ageInDays = Math.ceil((now - this.purchaseDate) / (1000 * 60 * 60 * 24));
  return ageInDays;
});

// Method to check if asset needs attention
assetSchema.methods.needsAttention = function() {
  const now = new Date();
  const warrantyDays = this.warrantyExpiry ? Math.ceil((this.warrantyExpiry - now) / (1000 * 60 * 60 * 24)) : 0;
  const amcDays = this.amcExpiry ? Math.ceil((this.amcExpiry - now) / (1000 * 60 * 60 * 24)) : 0;
  
  return warrantyDays <= 30 || amcDays <= 30 || this.status === 'in_repair';
};

// Method to get asset summary
assetSchema.methods.getSummary = function() {
  return {
    assetId: this.assetId,
    name: this.name,
    type: this.type,
    brand: this.brand,
    model: this.model,
    status: this.status,
    assignedTo: this.assignedTo,
    warrantyStatus: this.warrantyStatus,
    amcStatus: this.amcStatus,
    needsAttention: this.needsAttention()
  };
};

module.exports = mongoose.model('Asset', assetSchema); 
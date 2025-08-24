const mongoose = require('mongoose');

const amcSchema = new mongoose.Schema({
  ticketId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  asset: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Asset',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['preventive', 'corrective', 'emergency', 'upgrade'],
    default: 'corrective'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'pending_parts', 'pending_approval', 'completed', 'cancelled'],
    default: 'open'
  },
  raisedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  amcProvider: {
    type: String,
    required: true,
    trim: true
  },
  contractNumber: {
    type: String,
    trim: true
  },
  contactPerson: {
    name: String,
    phone: String,
    email: String
  },
  scheduledDate: {
    type: Date
  },
  completedDate: {
    type: Date
  },
  estimatedCost: {
    type: Number,
    default: 0
  },
  actualCost: {
    type: Number,
    default: 0
  },
  workDone: {
    type: String,
    trim: true
  },
  partsReplaced: [{
    name: String,
    quantity: Number,
    cost: Number
  }],
  nextMaintenanceDate: {
    type: Date
  },
  attachments: [{
    name: String,
    url: String,
    type: String
  }],
  notes: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for better query performance
amcSchema.index({ 
  ticketId: 1, 
  asset: 1, 
  status: 1, 
  priority: 1, 
  raisedBy: 1 
});

// Virtual for ticket age
amcSchema.virtual('age').get(function() {
  const now = new Date();
  const ageInDays = Math.ceil((now - this.createdAt) / (1000 * 60 * 60 * 24));
  return ageInDays;
});

// Virtual for resolution time
amcSchema.virtual('resolutionTime').get(function() {
  if (!this.completedDate) return null;
  const resolutionInDays = Math.ceil((this.completedDate - this.createdAt) / (1000 * 60 * 60 * 24));
  return resolutionInDays;
});

// Method to check if ticket is overdue
amcSchema.methods.isOverdue = function() {
  if (this.status === 'completed' || this.status === 'cancelled') return false;
  
  const now = new Date();
  const ageInDays = Math.ceil((now - this.createdAt) / (1000 * 60 * 60 * 24));
  
  // Define overdue thresholds based on priority
  const thresholds = {
    critical: 1,
    high: 3,
    medium: 7,
    low: 14
  };
  
  return ageInDays > thresholds[this.priority];
};

// Method to get ticket summary
amcSchema.methods.getSummary = function() {
  return {
    ticketId: this.ticketId,
    title: this.title,
    asset: this.asset,
    type: this.type,
    priority: this.priority,
    status: this.status,
    raisedBy: this.raisedBy,
    assignedTo: this.assignedTo,
    age: this.age,
    isOverdue: this.isOverdue(),
    scheduledDate: this.scheduledDate,
    completedDate: this.completedDate
  };
};

module.exports = mongoose.model('AMC', amcSchema); 
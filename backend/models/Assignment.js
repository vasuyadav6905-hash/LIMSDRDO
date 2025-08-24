const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  asset: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Asset',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedDivision: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Division'
  },
  assignedProject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Division'
  },
  assignmentDate: {
    type: Date,
    default: Date.now
  },
  returnDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['active', 'returned', 'transferred'],
    default: 'active'
  },
  transferTo: {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    division: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Division'
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Division'
    },
    date: Date
  },
  notes: {
    type: String,
    trim: true
  },
  conditionAtAssignment: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor'],
    default: 'good'
  },
  conditionAtReturn: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor']
  },
  returnNotes: {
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
assignmentSchema.index({ 
  asset: 1, 
  assignedTo: 1, 
  status: 1, 
  assignmentDate: 1 
});

// Virtual for assignment duration
assignmentSchema.virtual('duration').get(function() {
  if (!this.returnDate) return null;
  const durationInDays = Math.ceil((this.returnDate - this.assignmentDate) / (1000 * 60 * 60 * 24));
  return durationInDays;
});

// Method to get assignment summary
assignmentSchema.methods.getSummary = function() {
  return {
    assetId: this.asset,
    assignedTo: this.assignedTo,
    assignedBy: this.assignedBy,
    assignmentDate: this.assignmentDate,
    returnDate: this.returnDate,
    status: this.status,
    duration: this.duration,
    notes: this.notes
  };
};

module.exports = mongoose.model('Assignment', assignmentSchema); 
const mongoose = require('mongoose');

const divisionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  code: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  description: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    enum: ['division', 'project', 'group'],
    default: 'division'
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Division',
    default: null
  },
  head: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  color: {
    type: String,
    default: '#3B82F6'
  },
  budget: {
    type: Number,
    default: 0
  },
  location: {
    type: String,
    trim: true
  },
  contactPerson: {
    name: String,
    email: String,
    phone: String
  }
}, {
  timestamps: true
});

// Index for better query performance
divisionSchema.index({ code: 1, type: 1, parent: 1, isActive: 1 });

// Virtual for full path
divisionSchema.virtual('fullPath').get(function() {
  return this.parent ? `${this.parent.fullPath} > ${this.name}` : this.name;
});

// Method to get all children
divisionSchema.methods.getChildren = async function() {
  return await this.model('Division').find({ parent: this._id, isActive: true });
};

// Method to get all descendants
divisionSchema.methods.getDescendants = async function() {
  const descendants = [];
  const children = await this.getChildren();
  
  for (const child of children) {
    descendants.push(child);
    const childDescendants = await child.getDescendants();
    descendants.push(...childDescendants);
  }
  
  return descendants;
};

// Method to get hierarchy tree
divisionSchema.methods.getHierarchy = async function() {
  const hierarchy = {
    _id: this._id,
    name: this.name,
    code: this.code,
    type: this.type,
    children: []
  };
  
  const children = await this.getChildren();
  for (const child of children) {
    const childHierarchy = await child.getHierarchy();
    hierarchy.children.push(childHierarchy);
  }
  
  return hierarchy;
};

module.exports = mongoose.model('Division', divisionSchema); 
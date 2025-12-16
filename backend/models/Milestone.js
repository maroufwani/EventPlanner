const mongoose = require('mongoose');

const MilestoneSchema = new mongoose.Schema({
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide milestone title'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  dueDate: {
    type: Date,
    required: [true, 'Please provide due date']
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'overdue'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  assignedTo: {
    type: String,
    trim: true
  },
  reminderDate: {
    type: Date
  },
  reminderSent: {
    type: Boolean,
    default: false
  },
  completedDate: {
    type: Date
  },
  dependencies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Milestone'
  }],
  notes: {
    type: String,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

MilestoneSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Auto-update status to overdue if past due date and not completed
  if (this.dueDate < new Date() && this.status !== 'completed') {
    this.status = 'overdue';
  }
  
  next();
});

module.exports = mongoose.model('Milestone', MilestoneSchema);

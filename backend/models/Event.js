const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  planner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: [true, 'Please provide an event title'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  date: {
    type: Date,
    required: [true, 'Please provide an event date']
  },
  endDate: {
    type: Date
  },
  location: {
    type: String,
    trim: true
  },
  image: {
    type: String
  },
  status: {
    type: String,
    enum: ['planning', 'confirmed', 'ongoing', 'completed', 'archived'],
    default: 'planning'
  },
  category: {
    type: String,
    enum: ['wedding', 'conference', 'birthday', 'corporate', 'workshop', 'other'],
    default: 'other'
  },
  attendeeCount: {
    type: Number,
    default: 0
  },
  confirmedAttendees: {
    type: Number,
    default: 0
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

// Update the updatedAt timestamp before saving
EventSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Event', EventSchema);

const mongoose = require('mongoose');

const GuestSchema = new mongoose.Schema({
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Please provide guest name'],
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    trim: true
  },
  rsvpStatus: {
    type: String,
    enum: ['pending', 'attending', 'not-attending', 'maybe'],
    default: 'pending'
  },
  category: {
    type: String,
    trim: true
  },
  dietaryRestrictions: {
    type: String,
    trim: true
  },
  plusOne: {
    type: Boolean,
    default: false
  },
  notes: {
    type: String,
    trim: true
  },
  invitationSent: {
    type: Boolean,
    default: false
  },
  invitationSentDate: {
    type: Date
  },
  rsvpDate: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Guest', GuestSchema);

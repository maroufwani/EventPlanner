const mongoose = require('mongoose');

const TableSchema = new mongoose.Schema({
  tableName: {
    type: String,
    required: true,
    trim: true
  },
  capacity: {
    type: Number,
    required: true,
    min: 1
  },
  shape: {
    type: String,
    enum: ['round', 'rectangle', 'square', 'oval'],
    default: 'round'
  },
  position: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 }
  },
  specialAccess: {
    type: Boolean,
    default: false
  },
  notes: {
    type: String,
    trim: true
  }
});

const SeatAssignmentSchema = new mongoose.Schema({
  guest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Guest',
    required: true
  },
  tableId: {
    type: String,
    required: true
  },
  seatNumber: {
    type: Number
  }
});

const SeatingChartSchema = new mongoose.Schema({
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
    unique: true
  },
  tables: [TableSchema],
  seatAssignments: [SeatAssignmentSchema],
  layoutType: {
    type: String,
    enum: ['banquet', 'theater', 'classroom', 'cocktail', 'custom'],
    default: 'custom'
  },
  venueCapacity: {
    type: Number
  },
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

SeatingChartSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('SeatingChart', SeatingChartSchema);

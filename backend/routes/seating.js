const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const SeatingChart = require('../models/SeatingChart');
const Event = require('../models/Event');
const Guest = require('../models/Guest');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// @route   GET /api/seating/event/:eventId
// @desc    Get seating chart for an event
// @access  Private
router.get('/event/:eventId', protect, async (req, res) => {
  try {
    // Verify event ownership
    const event = await Event.findById(req.params.eventId);
    if (!event || event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    let seatingChart = await SeatingChart.findOne({ event: req.params.eventId })
      .populate('seatAssignments.guest');

    // Create default seating chart if doesn't exist
    if (!seatingChart) {
      seatingChart = await SeatingChart.create({
        event: req.params.eventId,
        tables: [],
        seatAssignments: []
      });
    }

    res.json({
      success: true,
      data: seatingChart
    });
  } catch (error) {
    console.error('Get seating chart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/seating/event/:eventId
// @desc    Update seating chart
// @access  Private
router.put('/event/:eventId', protect, async (req, res) => {
  try {
    // Verify event ownership
    const event = await Event.findById(req.params.eventId);
    if (!event || event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    let seatingChart = await SeatingChart.findOne({ event: req.params.eventId });

    if (!seatingChart) {
      seatingChart = await SeatingChart.create({
        event: req.params.eventId,
        ...req.body
      });
    } else {
      seatingChart = await SeatingChart.findByIdAndUpdate(
        seatingChart._id,
        req.body,
        { new: true, runValidators: true }
      ).populate('seatAssignments.guest');
    }

    res.json({
      success: true,
      message: 'Seating chart updated successfully',
      data: seatingChart
    });
  } catch (error) {
    console.error('Update seating chart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/seating/event/:eventId/table
// @desc    Add table to seating chart
// @access  Private
router.post('/event/:eventId/table', [
  protect,
  body('tableName').trim().notEmpty().withMessage('Table name is required'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
  validate
], async (req, res) => {
  try {
    // Verify event ownership
    const event = await Event.findById(req.params.eventId);
    if (!event || event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    let seatingChart = await SeatingChart.findOne({ event: req.params.eventId });

    if (!seatingChart) {
      seatingChart = await SeatingChart.create({
        event: req.params.eventId,
        tables: [req.body],
        seatAssignments: []
      });
    } else {
      seatingChart.tables.push(req.body);
      await seatingChart.save();
    }

    res.status(201).json({
      success: true,
      message: 'Table added successfully',
      data: seatingChart
    });
  } catch (error) {
    console.error('Add table error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/seating/event/:eventId/assign
// @desc    Assign guest to seat
// @access  Private
router.post('/event/:eventId/assign', [
  protect,
  body('guest').notEmpty().withMessage('Guest ID is required'),
  body('tableId').notEmpty().withMessage('Table ID is required'),
  validate
], async (req, res) => {
  try {
    // Verify event ownership
    const event = await Event.findById(req.params.eventId);
    if (!event || event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // Verify guest belongs to this event
    const guest = await Guest.findOne({ _id: req.body.guest, event: req.params.eventId });
    if (!guest) {
      return res.status(404).json({
        success: false,
        message: 'Guest not found in this event'
      });
    }

    let seatingChart = await SeatingChart.findOne({ event: req.params.eventId });

    if (!seatingChart) {
      return res.status(404).json({
        success: false,
        message: 'Seating chart not found'
      });
    }

    // Remove any existing assignment for this guest
    seatingChart.seatAssignments = seatingChart.seatAssignments.filter(
      assignment => assignment.guest.toString() !== req.body.guest
    );

    // Add new assignment
    seatingChart.seatAssignments.push({
      guest: req.body.guest,
      tableId: req.body.tableId,
      seatNumber: req.body.seatNumber
    });

    await seatingChart.save();
    await seatingChart.populate('seatAssignments.guest');

    res.json({
      success: true,
      message: 'Guest assigned to seat successfully',
      data: seatingChart
    });
  } catch (error) {
    console.error('Assign seat error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/seating/event/:eventId/unassign/:guestId
// @desc    Unassign guest from seat
// @access  Private
router.delete('/event/:eventId/unassign/:guestId', protect, async (req, res) => {
  try {
    // Verify event ownership
    const event = await Event.findById(req.params.eventId);
    if (!event || event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    const seatingChart = await SeatingChart.findOne({ event: req.params.eventId });

    if (!seatingChart) {
      return res.status(404).json({
        success: false,
        message: 'Seating chart not found'
      });
    }

    // Remove assignment for this guest
    seatingChart.seatAssignments = seatingChart.seatAssignments.filter(
      assignment => assignment.guest.toString() !== req.params.guestId
    );

    await seatingChart.save();
    await seatingChart.populate('seatAssignments.guest');

    res.json({
      success: true,
      message: 'Guest unassigned successfully',
      data: seatingChart
    });
  } catch (error) {
    console.error('Unassign seat error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/seating/event/:eventId/table/:tableId
// @desc    Delete table from seating chart
// @access  Private
router.delete('/event/:eventId/table/:tableId', protect, async (req, res) => {
  try {
    // Verify event ownership
    const event = await Event.findById(req.params.eventId);
    if (!event || event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    const seatingChart = await SeatingChart.findOne({ event: req.params.eventId });

    if (!seatingChart) {
      return res.status(404).json({
        success: false,
        message: 'Seating chart not found'
      });
    }

    // Remove table
    seatingChart.tables.id(req.params.tableId).deleteOne();

    // Remove all seat assignments for this table
    seatingChart.seatAssignments = seatingChart.seatAssignments.filter(
      assignment => assignment.tableId !== req.params.tableId
    );

    await seatingChart.save();

    res.json({
      success: true,
      message: 'Table deleted successfully',
      data: seatingChart
    });
  } catch (error) {
    console.error('Delete table error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/seating/event/:eventId/assign-batch
// @desc    Assign multiple guests to a table
// @access  Private
router.post('/event/:eventId/assign-batch', protect, async (req, res) => {
  try {
    const { guests, tableId } = req.body; // guests is array of guestIds

    if (!Array.isArray(guests) || !tableId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of guests and a tableId'
      });
    }

    // Verify event ownership
    const event = await Event.findById(req.params.eventId);
    if (!event || event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    let seatingChart = await SeatingChart.findOne({ event: req.params.eventId });

    if (!seatingChart) {
      return res.status(404).json({
        success: false,
        message: 'Seating chart not found'
      });
    }

    // Check table capacity
    const table = seatingChart.tables.id(tableId);
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found'
      });
    }

    const currentAssignments = seatingChart.seatAssignments.filter(
      a => a.tableId === tableId
    );

    if (currentAssignments.length + guests.length > table.capacity) {
      return res.status(400).json({
        success: false,
        message: `Not enough seats. Available: ${table.capacity - currentAssignments.length}, Requested: ${guests.length}`
      });
    }

    // Remove any existing assignments for these guests (re-assignment)
    seatingChart.seatAssignments = seatingChart.seatAssignments.filter(
      assignment => !guests.includes(assignment.guest.toString())
    );

    // Add new assignments
    guests.forEach(guestId => {
      seatingChart.seatAssignments.push({
        guest: guestId,
        tableId: tableId
      });
    });

    await seatingChart.save();
    // Optimization: Don't re-fetch from DB, just populate the document we have
    // (Mongoose returned document from save() can be populated)
    await seatingChart.populate('seatAssignments.guest');

    res.json({
      success: true,
      message: 'Guests assigned successfully',
      data: seatingChart
    });
  } catch (error) {
    console.error('Batch assign error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/seating/event/:eventId/unassign-batch
// @desc    Unassign multiple guests
// @access  Private
router.post('/event/:eventId/unassign-batch', protect, async (req, res) => {
  try {
    const { guests } = req.body; // guests is array of guestIds

    if (!Array.isArray(guests)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of guests'
      });
    }

    // Verify event ownership
    const event = await Event.findById(req.params.eventId);
    if (!event || event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    const seatingChart = await SeatingChart.findOne({ event: req.params.eventId });

    if (!seatingChart) {
      return res.status(404).json({
        success: false,
        message: 'Seating chart not found'
      });
    }

    // Remove assignments for these guests
    seatingChart.seatAssignments = seatingChart.seatAssignments.filter(
      assignment => !guests.includes(assignment.guest.toString())
    );

    await seatingChart.save();
    await seatingChart.populate('seatAssignments.guest');

    res.json({
      success: true,
      message: 'Guests unassigned successfully',
      data: seatingChart
    });
  } catch (error) {
    console.error('Batch unassign error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;

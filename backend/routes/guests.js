const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const Guest = require('../models/Guest');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// @route   GET /api/guests/event/:eventId
// @desc    Get all guests for an event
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

    const { rsvpStatus, category } = req.query;
    const query = { event: req.params.eventId };
    
    if (rsvpStatus) query.rsvpStatus = rsvpStatus;
    if (category) query.category = category;

    const guests = await Guest.find(query).sort({ name: 1 });

    // Calculate stats
    const stats = {
      total: guests.length,
      attending: guests.filter(g => g.rsvpStatus === 'attending').length,
      notAttending: guests.filter(g => g.rsvpStatus === 'not-attending').length,
      pending: guests.filter(g => g.rsvpStatus === 'pending').length,
      maybe: guests.filter(g => g.rsvpStatus === 'maybe').length
    };

    res.json({
      success: true,
      count: guests.length,
      stats,
      data: guests
    });
  } catch (error) {
    console.error('Get guests error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/guests
// @desc    Add guest to event
// @access  Private
router.post('/', [
  protect,
  body('event').notEmpty().withMessage('Event ID is required'),
  body('name').trim().notEmpty().withMessage('Guest name is required'),
  validate
], async (req, res) => {
  try {
    // Verify event ownership
    const event = await Event.findById(req.body.event);
    if (!event || event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    const guest = await Guest.create(req.body);

    // Update event attendee count
    event.attendeeCount = await Guest.countDocuments({ event: event._id });
    event.confirmedAttendees = await Guest.countDocuments({ 
      event: event._id, 
      rsvpStatus: 'attending' 
    });
    await event.save();

    res.status(201).json({
      success: true,
      message: 'Guest added successfully',
      data: guest
    });
  } catch (error) {
    console.error('Add guest error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/guests/:id
// @desc    Update guest
// @access  Private
router.put('/:id', [
  protect,
  body('name').optional().trim().notEmpty().withMessage('Guest name cannot be empty'),
  validate
], async (req, res) => {
  try {
    let guest = await Guest.findById(req.params.id).populate('event');
    
    if (!guest) {
      return res.status(404).json({
        success: false,
        message: 'Guest not found'
      });
    }

    // Check ownership
    if (guest.event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // Track if RSVP status changed
    const rsvpChanged = req.body.rsvpStatus && req.body.rsvpStatus !== guest.rsvpStatus;
    if (rsvpChanged) {
      req.body.rsvpDate = Date.now();
    }

    guest = await Guest.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    // Update event confirmed count if RSVP changed
    if (rsvpChanged) {
      const event = await Event.findById(guest.event);
      event.confirmedAttendees = await Guest.countDocuments({
        event: event._id,
        rsvpStatus: 'attending'
      });
      await event.save();
    }

    res.json({
      success: true,
      message: 'Guest updated successfully',
      data: guest
    });
  } catch (error) {
    console.error('Update guest error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/guests/:id
// @desc    Delete guest
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const guest = await Guest.findById(req.params.id).populate('event');

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: 'Guest not found'
      });
    }

    // Check ownership
    if (guest.event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    const eventId = guest.event._id;
    await guest.deleteOne();

    // Update event counts
    const event = await Event.findById(eventId);
    event.attendeeCount = await Guest.countDocuments({ event: eventId });
    event.confirmedAttendees = await Guest.countDocuments({
      event: eventId,
      rsvpStatus: 'attending'
    });
    await event.save();

    res.json({
      success: true,
      message: 'Guest deleted successfully'
    });
  } catch (error) {
    console.error('Delete guest error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;

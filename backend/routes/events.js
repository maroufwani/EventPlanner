const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// @route   GET /api/events/stats
// @desc    Get event statistics
// @access  Private
router.get('/stats', protect, async (req, res) => {
  console.log('GET /stats hit');
  try {
    if (!req.user) {
      throw new Error('User not found in request');
    }
    console.log('User ID:', req.user._id);
    
    const events = await Event.find({ planner: req.user._id });
    console.log('Events found:', events ? events.length : 'null');
    
    if (!events) {
      return res.json({
        success: true,
        data: {
          total: 0,
          upcoming: 0,
          planning: 0,
          completed: 0,
          totalGuests: 0
        }
      });
    }

    const stats = {
      total: events.length,
      upcoming: events.filter(e => e.date && new Date(e.date) > new Date()).length,
      planning: events.filter(e => e.status === 'planning').length,
      completed: events.filter(e => e.status === 'completed').length,
      totalGuests: events.reduce((acc, curr) => acc + (curr.attendeeCount || 0), 0)
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/events
// @desc    Get all events for logged in user
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, sortBy = 'date', order = 'asc' } = req.query;
    
    // Build query
    const query = { planner: req.user.id };
    if (status) {
      query.status = status;
    }

    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = order === 'desc' ? -1 : 1;

    const events = await Event.find(query).sort(sortOptions);

    res.json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});



// @route   GET /api/events/:id
// @desc    Get single event
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Check ownership
    if (event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this event'
      });
    }

    res.json({
      success: true,
      data: event
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/events
// @desc    Create new event
// @access  Private
router.post('/', [
  protect,
  body('title').trim().notEmpty().withMessage('Event title is required'),
  body('date').isISO8601().withMessage('Valid event date is required'),
  validate
], async (req, res) => {
  try {
    const eventData = {
      ...req.body,
      planner: req.user.id
    };

    const event = await Event.create(eventData);

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/events/:id
// @desc    Update event
// @access  Private
router.put('/:id', [
  protect,
  body('title').optional().trim().notEmpty().withMessage('Event title cannot be empty'),
  body('date').optional().isISO8601().withMessage('Valid event date is required'),
  validate
], async (req, res) => {
  try {
    let event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Check ownership
    if (event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this event'
      });
    }

    event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      message: 'Event updated successfully',
      data: event
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/events/:id
// @desc    Delete event
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Check ownership
    if (event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this event'
      });
    }

    await event.deleteOne();

    res.json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;

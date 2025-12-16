const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const Milestone = require('../models/Milestone');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// @route   GET /api/timeline/event/:eventId
// @desc    Get all milestones for an event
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

    const { status, priority } = req.query;
    const query = { event: req.params.eventId };
    
    if (status) query.status = status;
    if (priority) query.priority = priority;

    const milestones = await Milestone.find(query)
      .populate('dependencies')
      .sort({ dueDate: 1 });

    res.json({
      success: true,
      count: milestones.length,
      data: milestones
    });
  } catch (error) {
    console.error('Get milestones error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/timeline
// @desc    Create milestone
// @access  Private
router.post('/', [
  protect,
  body('event').notEmpty().withMessage('Event ID is required'),
  body('title').trim().notEmpty().withMessage('Milestone title is required'),
  body('dueDate').isISO8601().withMessage('Valid due date is required'),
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

    const milestone = await Milestone.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Milestone created successfully',
      data: milestone
    });
  } catch (error) {
    console.error('Create milestone error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/timeline/:id
// @desc    Update milestone
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let milestone = await Milestone.findById(req.params.id).populate('event');

    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found'
      });
    }

    // Check ownership
    if (milestone.event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // If marking as completed, set completedDate
    if (req.body.status === 'completed' && milestone.status !== 'completed') {
      req.body.completedDate = Date.now();
    }

    milestone = await Milestone.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('dependencies');

    res.json({
      success: true,
      message: 'Milestone updated successfully',
      data: milestone
    });
  } catch (error) {
    console.error('Update milestone error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/timeline/:id
// @desc    Delete milestone
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const milestone = await Milestone.findById(req.params.id).populate('event');

    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found'
      });
    }

    // Check ownership
    if (milestone.event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    await milestone.deleteOne();

    res.json({
      success: true,
      message: 'Milestone deleted successfully'
    });
  } catch (error) {
    console.error('Delete milestone error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;

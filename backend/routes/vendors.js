const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const Vendor = require('../models/Vendor');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const User = require('../models/User');

// @route   GET /api/vendors/registered
// @desc    Get all registered users with role 'vendor'
// @access  Private
router.get('/registered', protect, async (req, res) => {
  try {
    const vendors = await User.find({ role: 'vendor' })
      .select('name email')
      .sort({ name: 1 });

    res.json({
      success: true,
      count: vendors.length,
      data: vendors
    });
  } catch (error) {
    console.error('Get registered vendors error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/vendors/my-events
// @desc    Get all events assigned to the current vendor user
// @access  Private
router.get('/my-events', protect, async (req, res) => {
  console.log('GET /vendors/my-events called');
  console.log('User ID:', req.user.id);
  try {
    const vendors = await Vendor.find({ user: req.user.id })
      .populate('event')
      .sort({ createdAt: -1 });

    console.log(`Found ${vendors.length} vendor entries for user`);

    res.json({
      success: true,
      count: vendors.length,
      data: vendors
    });
  } catch (error) {
    console.error('Get vendor events error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message
    });
  }
});

// @route   GET /api/vendors/event/:eventId
// @desc    Get all vendors for an event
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

    const { serviceType, status } = req.query;
    const query = { event: req.params.eventId };

    if (serviceType) query.serviceType = serviceType;
    if (status) query.status = status;

    if (status) query.status = status;

    const vendors = await Vendor.find(query)
      .populate('user', 'name email')
      .sort({ name: 1 });

    res.json({
      success: true,
      count: vendors.length,
      data: vendors
    });
  } catch (error) {
    console.error('Get vendors error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/vendors
// @desc    Add vendor to event
// @access  Private
router.post('/', [
  protect,
  body('event').notEmpty().withMessage('Event ID is required'),
  body('name').trim().notEmpty().withMessage('Vendor name is required'),
  body('serviceType').notEmpty().withMessage('Service type is required'),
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

    const vendor = await Vendor.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Vendor added successfully',
      data: vendor
    });
  } catch (error) {
    console.error('Add vendor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/vendors/:id
// @desc    Update vendor
// @access  Private
router.put('/:id', [
  protect,
  body('name').optional().trim().notEmpty().withMessage('Vendor name cannot be empty'),
  body('serviceType').optional().notEmpty().withMessage('Service type cannot be empty'),
  validate
], async (req, res) => {
  try {
    let vendor = await Vendor.findById(req.params.id).populate('event');

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found'
      });
    }

    // Check ownership
    if (vendor.event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    vendor = await Vendor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      message: 'Vendor updated successfully',
      data: vendor
    });
  } catch (error) {
    console.error('Update vendor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/vendors/:id
// @desc    Delete vendor
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id).populate('event');

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found'
      });
    }

    // Check ownership
    if (vendor.event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    await vendor.deleteOne();

    res.json({
      success: true,
      message: 'Vendor deleted successfully'
    });
  } catch (error) {
    console.error('Delete vendor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;

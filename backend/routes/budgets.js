const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const Budget = require('../models/Budget');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// @route   GET /api/budgets/event/:eventId
// @desc    Get budget for an event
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

    let budget = await Budget.findOne({ event: req.params.eventId });

    // Create default budget if doesn't exist
    if (!budget) {
      budget = await Budget.create({
        event: req.params.eventId,
        totalBudget: 0,
        categories: []
      });
    }

    const totals = budget.calculateTotals();

    res.json({
      success: true,
      data: {
        ...budget.toObject(),
        totals
      }
    });
  } catch (error) {
    console.error('Get budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/budgets/event/:eventId
// @desc    Update budget for an event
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

    let budget = await Budget.findOne({ event: req.params.eventId });

    if (!budget) {
      budget = await Budget.create({
        event: req.params.eventId,
        ...req.body
      });
    } else {
      budget = await Budget.findByIdAndUpdate(budget._id, req.body, {
        new: true,
        runValidators: true
      });
    }

    const totals = budget.calculateTotals();

    res.json({
      success: true,
      message: 'Budget updated successfully',
      data: {
        ...budget.toObject(),
        totals
      }
    });
  } catch (error) {
    console.error('Update budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/budgets/event/:eventId/category
// @desc    Add category to budget
// @access  Private
router.post('/event/:eventId/category', [
  protect,
  body('name').trim().notEmpty().withMessage('Category name is required'),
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

    let budget = await Budget.findOne({ event: req.params.eventId });

    if (!budget) {
      budget = await Budget.create({
        event: req.params.eventId,
        totalBudget: 0,
        categories: [{ name: req.body.name, items: [] }]
      });
    } else {
      budget.categories.push({ name: req.body.name, items: [] });
      await budget.save();
    }

    res.status(201).json({
      success: true,
      message: 'Category added successfully',
      data: budget
    });
  } catch (error) {
    console.error('Add category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/budgets/event/:eventId/category/:categoryId/item
// @desc    Add item to budget category
// @access  Private
router.post('/event/:eventId/category/:categoryId/item', [
  protect,
  body('name').trim().notEmpty().withMessage('Item name is required'),
  body('estimatedCost').isNumeric().withMessage('Estimated cost must be a number'),
  validate
], async (req, res) => {
  try {
    console.log('Adding budget item:', req.body);
    // Verify event ownership
    const event = await Event.findById(req.params.eventId);
    if (!event || event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    const budget = await Budget.findOne({ event: req.params.eventId });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found'
      });
    }

    const category = budget.categories.id(req.params.categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    category.items.push(req.body);
    await budget.save();

    const totals = budget.calculateTotals();

    res.status(201).json({
      success: true,
      message: 'Item added successfully',
      data: {
        ...budget.toObject(),
        totals
      }
    });
  } catch (error) {
    console.error('Add item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   DELETE /api/budgets/event/:eventId/category/:categoryId
// @desc    Delete category from budget
// @access  Private
router.delete('/event/:eventId/category/:categoryId', protect, async (req, res) => {
  try {
    // Verify event ownership
    const event = await Event.findById(req.params.eventId);
    if (!event || event.planner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    const budget = await Budget.findOne({ event: req.params.eventId });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found'
      });
    }

    budget.categories.id(req.params.categoryId).deleteOne();
    await budget.save();

    res.json({
      success: true,
      message: 'Category deleted successfully',
      data: budget
    });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;

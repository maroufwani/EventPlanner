const mongoose = require('mongoose');

const BudgetItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  estimatedCost: {
    type: Number,
    required: true,
    default: 0
  },
  actualCost: {
    type: Number,
    default: 0
  },
  paid: {
    type: Boolean,
    default: false
  },
  notes: {
    type: String,
    trim: true
  }
});

const BudgetCategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  items: [BudgetItemSchema]
});

const BudgetSchema = new mongoose.Schema({
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
    unique: true
  },
  totalBudget: {
    type: Number,
    required: [true, 'Please provide total budget'],
    default: 0
  },
  categories: [BudgetCategorySchema],
  alertThreshold: {
    type: Number,
    default: 90,
    min: 0,
    max: 100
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

// Calculate totals
BudgetSchema.methods.calculateTotals = function() {
  let totalEstimated = 0;
  let totalActual = 0;

  this.categories.forEach(category => {
    category.items.forEach(item => {
      totalEstimated += item.estimatedCost || 0;
      totalActual += item.actualCost || 0;
    });
  });

  return {
    totalEstimated,
    totalActual,
    remaining: this.totalBudget - totalActual,
    percentSpent: this.totalBudget > 0 ? (totalActual / this.totalBudget) * 100 : 0
  };
};

BudgetSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Budget', BudgetSchema);

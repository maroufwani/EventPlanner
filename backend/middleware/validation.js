const { validationResult } = require('express-validator');

// Middleware to check validation results
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  }
  
  next();
};

// Sanitize input to prevent NoSQL injection
exports.sanitizeInput = (input) => {
  if (typeof input === 'string') {
    return input.replace(/[{}$]/g, '');
  }
  return input;
};

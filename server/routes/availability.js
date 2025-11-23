const express = require('express');
const { body } = require('express-validator');
const { 
  getAvailableSlots, 
  setAvailability,
  getAdminAvailability
} = require('../controllers/availabilityController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const availabilityValidation = [
  body('availabilities').isArray().withMessage('Availabilities must be an array'),
  body('availabilities.*.dayOfWeek').isInt({ min: 0, max: 6 }).withMessage('Day of week must be between 0 and 6'),
  body('availabilities.*.startTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid start time is required (HH:MM)'),
  body('availabilities.*.endTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid end time is required (HH:MM)')
];

// Routes
router.get('/slots', getAvailableSlots);
router.get('/admin', authenticate, authorize('admin'), getAdminAvailability);
router.post('/', authenticate, authorize('admin'), availabilityValidation, setAvailability);

module.exports = router;
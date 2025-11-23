const express = require('express');
const { body } = require('express-validator');
const { 
  createAppointment, 
  getUserAppointments, 
  cancelAppointment 
} = require('../controllers/appointmentController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Validation rules
const appointmentValidation = [
  body('startTime').isISO8601().withMessage('Valid start time is required'),
  body('endTime').isISO8601().withMessage('Valid end time is required'),
  body('adminId').isInt().withMessage('Valid admin ID is required')
];

// Routes
router.post('/', authorize('client'), appointmentValidation, createAppointment);
router.get('/', getUserAppointments);
router.put('/:id/cancel', cancelAppointment);

module.exports = router;
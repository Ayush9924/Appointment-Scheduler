const { validationResult } = require('express-validator');
const { Appointment, User, Availability } = require('../models');
const { sendAppointmentConfirmation, sendAppointmentCancellation } = require('../utils/emailService');
const { Op } = require('sequelize');

// Check for scheduling conflicts
const hasSchedulingConflict = async (startTime, endTime, adminId, excludeAppointmentId = null) => {
  const whereClause = {
    adminId,
    startTime: { [Op.lt]: endTime },
    endTime: { [Op.gt]: startTime },
    status: 'scheduled'
  };

  if (excludeAppointmentId) {
    whereClause.id = { [Op.ne]: excludeAppointmentId };
  }

  const conflictingAppointment = await Appointment.findOne({
    where: whereClause,
    include: [{ model: User, as: 'user', attributes: ['id', 'name'] }]
  });

  return conflictingAppointment;
};

// Check if time slot is within admin's availability
const isWithinAvailability = async (startTime, endTime, adminId) => {
  const dayOfWeek = startTime.getDay();
  const startTimeStr = startTime.toTimeString().slice(0, 8);
  const endTimeStr = endTime.toTimeString().slice(0, 8);

  const availability = await Availability.findOne({
    where: {
      adminId,
      dayOfWeek,
      startTime: { [Op.lte]: startTimeStr },
      endTime: { [Op.gte]: endTimeStr }
    }
  });

  return !!availability;
};

// Create a new appointment
const createAppointment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { startTime, endTime, notes, adminId } = req.body;
    const userId = req.user.id;

    // Convert to Date objects
    const start = new Date(startTime);
    const end = new Date(endTime);

    // Validate time (end time should be after start time)
    if (end <= start) {
      return res.status(400).json({ message: 'End time must be after start time' });
    }

    // Check if within admin's availability
    const withinAvailability = await isWithinAvailability(start, end, adminId);
    if (!withinAvailability) {
      return res.status(400).json({ message: 'Selected time is not within admin availability' });
    }

    // Check for scheduling conflicts
    const conflict = await hasSchedulingConflict(start, end, adminId);
    if (conflict) {
      return res.status(409).json({ 
        message: 'Scheduling conflict: Another appointment exists at this time',
        conflictingAppointment: conflict 
      });
    }

    // Create appointment
    const appointment = await Appointment.create({
      userId,
      adminId,
      startTime: start,
      endTime: end,
      notes,
      status: 'scheduled'
    });

    // Get user details for response
    const user = await User.findByPk(userId);
    const adminUser = await User.findByPk(adminId);

    // Send confirmation email (optional)
    try {
      await sendAppointmentConfirmation(user, appointment);
    } catch (emailError) {
      console.error('Error sending confirmation email:', emailError);
    }

    // Return appointment with user details
    const appointmentWithDetails = await Appointment.findByPk(appointment.id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'admin', attributes: ['id', 'name', 'email'] }
      ]
    });

    res.status(201).json({
      message: 'Appointment created successfully',
      appointment: appointmentWithDetails
    });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ message: 'Server error creating appointment' });
  }
};

// Get all appointments for the logged-in user
const getUserAppointments = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

    let whereClause = {};
    
    if (req.user.role === 'client') {
      whereClause.userId = userId;
    } else if (req.user.role === 'admin') {
      whereClause.adminId = userId;
    }

    if (status && status !== 'all') {
      whereClause.status = status;
    }

    const appointments = await Appointment.findAll({
      where: whereClause,
      include: [
        { 
          model: User, 
          as: 'user', 
          attributes: ['id', 'name', 'email'] 
        },
        { 
          model: User, 
          as: 'admin', 
          attributes: ['id', 'name', 'email'] 
        }
      ],
      order: [['startTime', 'DESC']]
    });

    res.json({ appointments });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ message: 'Server error fetching appointments' });
  }
};

// Cancel an appointment
const cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const appointment = await Appointment.findByPk(id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'admin', attributes: ['id', 'name', 'email'] }
      ]
    });

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check if user owns the appointment or is admin
    if (appointment.userId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this appointment' });
    }

    // Update status to cancelled
    appointment.status = 'cancelled';
    await appointment.save();

    // Send cancellation email (optional)
    try {
      await sendAppointmentCancellation(appointment.user, appointment);
    } catch (emailError) {
      console.error('Error sending cancellation email:', emailError);
    }

    res.json({ message: 'Appointment cancelled successfully', appointment });
  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({ message: 'Server error cancelling appointment' });
  }
};

// Get appointment by ID
const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const appointment = await Appointment.findByPk(id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'admin', attributes: ['id', 'name', 'email'] }
      ]
    });

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check if user owns the appointment or is admin
    if (appointment.userId !== userId && appointment.adminId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this appointment' });
    }

    res.json({ appointment });
  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({ message: 'Server error fetching appointment' });
  }
};

module.exports = {
  createAppointment,
  getUserAppointments,
  cancelAppointment,
  getAppointmentById
};
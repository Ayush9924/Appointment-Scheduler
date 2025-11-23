const { validationResult } = require('express-validator');
const { Availability, User, Appointment } = require('../models');
const { Op } = require('sequelize');

// Get all available time slots
const getAvailableSlots = async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    
    // Get day of week (0 = Sunday, 6 = Saturday)
    const dayOfWeek = targetDate.getDay();
    
    // Find all availability for this day of week
    const availabilities = await Availability.findAll({
      where: { dayOfWeek },
      include: [{ 
        model: User, 
        as: 'admin', 
        attributes: ['id', 'name', 'email'] 
      }]
    });
    
    // If no availability found, return empty array
    if (availabilities.length === 0) {
      return res.json({ 
        date: targetDate.toISOString().split('T')[0],
        availabilities: [] 
      });
    }
    
    // Get existing appointments for this date to check for conflicts
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);
    
    const existingAppointments = await Appointment.findAll({
      where: {
        startTime: {
          [Op.between]: [startOfDay, endOfDay]
        },
        status: 'scheduled'
      },
      attributes: ['id', 'startTime', 'endTime', 'adminId']
    });
    
    // Format the response with proper date/time information
    const formattedSlots = [];
    
    for (const slot of availabilities) {
      const start = new Date(targetDate);
      const [startHours, startMinutes] = slot.startTime.split(':').map(Number);
      start.setHours(startHours, startMinutes, 0, 0);
      
      const end = new Date(targetDate);
      const [endHours, endMinutes] = slot.endTime.split(':').map(Number);
      end.setHours(endHours, endMinutes, 0, 0);
      
      // Check if this slot has any conflicting appointments
      const hasConflict = existingAppointments.some(appt => {
        return appt.adminId === slot.adminId && 
               ((new Date(appt.startTime) < end && new Date(appt.endTime) > start));
      });
      
      if (!hasConflict) {
        formattedSlots.push({
          id: slot.id,
          adminId: slot.adminId,
          admin: slot.admin,
          dayOfWeek: slot.dayOfWeek,
          startTime: slot.startTime,
          endTime: slot.endTime,
          startDateTime: start.toISOString(),
          endDateTime: end.toISOString(),
          duration: (end - start) / (1000 * 60) // duration in minutes
        });
      }
    }
    
    res.json({ 
      date: targetDate.toISOString().split('T')[0],
      availabilities: formattedSlots 
    });
  } catch (error) {
    console.error('Get available slots error:', error);
    res.status(500).json({ message: 'Server error fetching available slots' });
  }
};

// Set admin availability
const setAvailability = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const adminId = req.user.id;
    const { availabilities } = req.body;

    // First, remove existing availability for this admin
    await Availability.destroy({ where: { adminId } });

    // Create new availability slots
    const createdSlots = [];
    for (const slot of availabilities) {
      const newSlot = await Availability.create({
        adminId,
        dayOfWeek: parseInt(slot.dayOfWeek),
        startTime: slot.startTime,
        endTime: slot.endTime
      });
      
      // Get the admin user details for the response
      const adminUser = await User.findByPk(adminId, {
        attributes: ['id', 'name']
      });
      
      createdSlots.push({
        ...newSlot.toJSON(),
        admin: adminUser
      });
    }

    res.json({ 
      message: 'Availability updated successfully',
      availabilities: createdSlots 
    });
  } catch (error) {
    console.error('Set availability error:', error);
    res.status(500).json({ message: 'Server error setting availability' });
  }
};

// Get availability for current admin
const getAdminAvailability = async (req, res) => {
  try {
    const adminId = req.user.id;
    
    const availability = await Availability.findAll({
      where: { adminId },
      order: [['dayOfWeek', 'ASC'], ['startTime', 'ASC']]
    });
    
    res.json({ availability });
  } catch (error) {
    console.error('Get admin availability error:', error);
    res.status(500).json({ message: 'Server error fetching admin availability' });
  }
};

module.exports = {
  getAvailableSlots,
  setAvailability,
  getAdminAvailability
};
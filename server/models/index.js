const User = require('./User');
const Appointment = require('./Appointment');
const Availability = require('./Availability');

// Define associations
User.hasMany(Appointment, { foreignKey: 'userId', as: 'clientAppointments' });
Appointment.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Appointment, { foreignKey: 'adminId', as: 'adminAppointments' });
Appointment.belongsTo(User, { foreignKey: 'adminId', as: 'admin' });

User.hasMany(Availability, { foreignKey: 'adminId', as: 'availabilities' });
Availability.belongsTo(User, { foreignKey: 'adminId', as: 'admin' });

module.exports = {
  User,
  Appointment,
  Availability
};
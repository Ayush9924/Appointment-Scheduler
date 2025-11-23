const nodemailer = require('nodemailer');

// Create a transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Send appointment confirmation email
const sendAppointmentConfirmation = async (user, appointment) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: 'Appointment Confirmation',
    html: `
      <h2>Your Appointment has been Confirmed</h2>
      <p>Hello ${user.name},</p>
      <p>Your appointment has been scheduled for:</p>
      <p><strong>Date & Time:</strong> ${new Date(appointment.startTime).toLocaleString()}</p>
      <p>Thank you for choosing our service!</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Confirmation email sent successfully');
  } catch (error) {
    console.error('Error sending confirmation email:', error);
  }
};

// Send appointment cancellation email
const sendAppointmentCancellation = async (user, appointment) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: 'Appointment Cancellation',
    html: `
      <h2>Your Appointment has been Cancelled</h2>
      <p>Hello ${user.name},</p>
      <p>Your appointment scheduled for ${new Date(appointment.startTime).toLocaleString()} has been cancelled.</p>
      <p>If this was a mistake or you need to reschedule, please contact us.</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Cancellation email sent successfully');
  } catch (error) {
    console.error('Error sending cancellation email:', error);
  }
};

// Send appointment reminder (to be called by a scheduled job)
const sendAppointmentReminder = async (user, appointment) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: 'Appointment Reminder',
    html: `
      <h2>Appointment Reminder</h2>
      <p>Hello ${user.name},</p>
      <p>This is a reminder that you have an appointment scheduled for:</p>
      <p><strong>Date & Time:</strong> ${new Date(appointment.startTime).toLocaleString()}</p>
      <p>We look forward to seeing you!</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Reminder email sent successfully');
  } catch (error) {
    console.error('Error sending reminder email:', error);
  }
};

module.exports = {
  sendAppointmentConfirmation,
  sendAppointmentCancellation,
  sendAppointmentReminder
};
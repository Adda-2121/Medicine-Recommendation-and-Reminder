const fs = require('fs');
const path = require('path');
const { sequelize } = require('../config/database');

const models = {};

// Auto-load all models
fs.readdirSync(__dirname)
  .filter(file => file !== 'index.js' && file.endsWith('.js') && file !== 'TreatmentPlan.js') // Explicitly ignore TreatmentPlan.js if it's still there
  .forEach(file => {
    const model = require(path.join(__dirname, file));
    models[model.name] = model;
  });

// Setup relationships
if (models.User) {
  // Profiles
  if (models.DoctorProfile) {
    models.User.hasOne(models.DoctorProfile, { foreignKey: 'user_id', as: 'doctor_profile' });
    models.DoctorProfile.belongsTo(models.User, { foreignKey: 'user_id' });
  }
  if (models.PatientProfile) {
    models.User.hasOne(models.PatientProfile, { foreignKey: 'user_id', as: 'patient_profile' });
    models.PatientProfile.belongsTo(models.User, { foreignKey: 'user_id' });
  }
  
  // Appointments
  if (models.Appointment) {
    models.User.hasMany(models.Appointment, { as: 'PatientAppointments', foreignKey: 'patient_id' });
    models.User.hasMany(models.Appointment, { as: 'DoctorAppointments', foreignKey: 'doctor_id' });
  }

  // Consultations
  if (models.Consultation) {
    models.User.hasMany(models.Consultation, { as: 'PatientConsultations', foreignKey: 'patient_id' });
    models.User.hasMany(models.Consultation, { as: 'DoctorConsultations', foreignKey: 'doctor_id' });
  }
  
  // Chat
  if (models.ChatMessage) {
    models.User.hasMany(models.ChatMessage, { foreignKey: 'sender_id' });
  }

  // Prescriptions & Reminders
  if (models.Prescription) {
    models.User.hasMany(models.Prescription, { as: 'PatientPrescriptions', foreignKey: 'patient_id' });
    models.User.hasMany(models.Prescription, { as: 'DoctorPrescriptions', foreignKey: 'doctor_id' });
  }
  
  if (models.Reminder) {
    models.User.hasMany(models.Reminder, { foreignKey: 'patient_id' });
  }
  
  if (models.AdherenceLog) {
    models.User.hasMany(models.AdherenceLog, { foreignKey: 'patient_id' });
  }

  if (models.Notification) {
    models.User.hasMany(models.Notification, { foreignKey: 'user_id' });
  }
}

if (models.Appointment) {
  models.Appointment.belongsTo(models.User, { as: 'Patient', foreignKey: 'patient_id' });
  models.Appointment.belongsTo(models.User, { as: 'Doctor', foreignKey: 'doctor_id' });
  if (models.Consultation) {
    models.Appointment.hasOne(models.Consultation, { foreignKey: 'appointment_id' });
  }
}

if (models.Consultation) {
  models.Consultation.belongsTo(models.Appointment, { foreignKey: 'appointment_id' });
  models.Consultation.belongsTo(models.User, { as: 'Patient', foreignKey: 'patient_id' });
  models.Consultation.belongsTo(models.User, { as: 'Doctor', foreignKey: 'doctor_id' });
  
  if (models.ChatMessage) {
    models.Consultation.hasMany(models.ChatMessage, { foreignKey: 'consultation_id' });
  }
  if (models.Prescription) {
    models.Consultation.hasMany(models.Prescription, { foreignKey: 'consultation_id' });
  }
}

if (models.Prescription) {
  models.Prescription.belongsTo(models.Consultation, { foreignKey: 'consultation_id' });
  models.Prescription.belongsTo(models.User, { as: 'Patient', foreignKey: 'patient_id' });
  models.Prescription.belongsTo(models.User, { as: 'Doctor', foreignKey: 'doctor_id' });
  
  if (models.Schedule) {
    models.Prescription.hasMany(models.Schedule, { foreignKey: 'prescription_id' });
  }
}

if (models.Schedule) {
  models.Schedule.belongsTo(models.Prescription, { foreignKey: 'prescription_id' });
  // Schedule links to Medicine
  if (models.Medicine) {
    models.Schedule.belongsTo(models.Medicine, { foreignKey: 'medicine_id' });
    models.Medicine.hasMany(models.Schedule, { foreignKey: 'medicine_id' });
  }
  
  if (models.Reminder) {
    models.Schedule.hasMany(models.Reminder, { foreignKey: 'schedule_id' });
  }
}

if (models.Reminder) {
  models.Reminder.belongsTo(models.Schedule, { foreignKey: 'schedule_id' });
  models.Reminder.belongsTo(models.User, { as: 'Patient', foreignKey: 'patient_id' });
  
  if (models.AdherenceLog) {
    models.Reminder.hasMany(models.AdherenceLog, { foreignKey: 'reminder_id' });
  }
}

if (models.AdherenceLog) {
  models.AdherenceLog.belongsTo(models.Reminder, { foreignKey: 'reminder_id' });
  models.AdherenceLog.belongsTo(models.User, { as: 'Patient', foreignKey: 'patient_id' });
}

if (models.ChatMessage) {
  models.ChatMessage.belongsTo(models.Consultation, { foreignKey: 'consultation_id' });
  models.ChatMessage.belongsTo(models.User, { as: 'Sender', foreignKey: 'sender_id' });
}

if (models.Notification) {
  models.Notification.belongsTo(models.User, { foreignKey: 'user_id' });
}

models.sequelize = sequelize;
module.exports = models;

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Schedule = require('./Schedule');
const User = require('./User'); // to query quickly by patient

const Reminder = sequelize.define('Reminder', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  schedule_id: {
    type: DataTypes.UUID,
    allowNull: true, // Null for non-medicine reminders
    references: {
      model: Schedule,
      key: 'id'
    },
    onDelete: 'CASCADE',
  },
  patient_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  reminder_type: {
    type: DataTypes.ENUM('medicine', 'appointment', 'follow_up', 'test'),
    allowNull: false,
  },
  description: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  scheduled_time: {
    type: DataTypes.DATE, // Specific UTC datetime
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('pending', 'sent', 'taken', 'skipped', 'snoozed'),
    defaultValue: 'pending',
  }
}, {
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Reminder;

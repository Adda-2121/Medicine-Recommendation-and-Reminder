const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Reminder = require('./Reminder');
const User = require('./User'); // patient

const AdherenceLog = sequelize.define('AdherenceLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  reminder_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: Reminder,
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
  action: {
    type: DataTypes.ENUM('taken', 'snoozed', 'skipped', 'missed'),
    allowNull: false,
  },
  action_time: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  notes: {
    type: DataTypes.STRING,
    allowNull: true,
  }
}, {
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = AdherenceLog;

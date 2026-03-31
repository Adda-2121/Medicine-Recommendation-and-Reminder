const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Prescription = require('./Prescription');
const Medicine = require('./Medicine');
const User = require('./User'); // to query quickly by patient

const Schedule = sequelize.define('Schedule', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  prescription_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: Prescription,
      key: 'id'
    },
    onDelete: 'CASCADE',
  },
  medicine_id: {
    type: DataTypes.UUID,
    allowNull: true, // Could be null if using free text medicine name instead
    references: {
      model: Medicine,
      key: 'id'
    }
  },
  medicine_name: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  patient_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  dose: {
    type: DataTypes.STRING,
    allowNull: false, // E.g., '1 tablet'
  },
  frequency: {
    type: DataTypes.STRING,
    allowNull: false, // E.g., 'Twice a day'
  },
  duration_days: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  start_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  end_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  times_per_day: {
    type: DataTypes.JSONB, // E.g., ["08:00", "20:00"]
    allowNull: false,
    defaultValue: []
  }
}, {
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Schedule;

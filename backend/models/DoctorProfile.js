const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const DoctorProfile = sequelize.define('DoctorProfile', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    },
    onDelete: 'CASCADE',
  },
  specialty: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  license_number: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  experience_years: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  license_issuing_authority: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  license_expiry_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  verification_document: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  selfie_document: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  availability: {
    type: DataTypes.JSONB, // or JSON for simple string, but postgres supports JSONB
    allowNull: true,
    defaultValue: [] 
    // Example format: [{ day: 'Monday', slots: ['09:00', '10:00'] }]
  }
}, {
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = DoctorProfile;

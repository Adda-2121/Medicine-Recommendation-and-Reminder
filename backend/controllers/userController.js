const { User, DoctorProfile, PatientProfile } = require('../models');
const bcrypt = require('bcryptjs');

// @desc    Get all users (filter by role optional)
// @route   GET /api/users
// @access  Private (Admin)
exports.getUsers = async (req, res) => {
  try {
    const { role } = req.query;
    let whereClause = {};
    if (role) {
      whereClause.role = role;
    }

    const users = await User.findAll({
      where: whereClause,
      attributes: { exclude: ['password'] },
      include: [
        { model: DoctorProfile, as: 'doctor_profile' },
        { model: PatientProfile, as: 'patient_profile' }
      ],
      order: [['created_at', 'DESC']]
    });

    res.status(200).json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
};

// @desc    Create a new user (Doctor/Admin etc)
// @route   POST /api/users
// @access  Private (Admin)
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, specialty, license_number, experience_years } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userPayload = {
      name,
      email,
      password: hashedPassword,
      role: role || 'patient',
      is_verified: role === 'doctor' ? false : true,
    };

    const user = await User.create(userPayload);

    if (role === 'doctor') {
      await DoctorProfile.create({
        user_id: user.id,
        specialty,
        license_number,
        experience_years,
      });
    } else if (role === 'patient') {
      await PatientProfile.create({
        user_id: user.id
      });
    }

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        is_verified: user.is_verified
      },
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Server error creating user' });
  }
};

// @desc    Verify a doctor
// @route   PUT /api/users/:id/verify
// @access  Private (Admin)
exports.verifyDoctor = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'doctor') {
      return res.status(400).json({ message: 'Only doctors can be verified' });
    }

    // Toggle verification status or explicitly set
    user.is_verified = req.body.is_verified !== undefined ? req.body.is_verified : true;
    await user.save();

    res.status(200).json({
      message: `Doctor ${user.is_verified ? 'verified' : 'unverified'} successfully`,
      user: {
        id: user.id,
        name: user.name,
        is_verified: user.is_verified
      }
    });

  } catch (error) {
    console.error('Verify doctor error:', error);
    res.status(500).json({ message: 'Server error verifying doctor' });
  }
};

// @desc    Get verified doctors for patients
// @route   GET /api/users/doctors
// @access  Private (Patient/All)
exports.getVerifiedDoctors = async (req, res) => {
  try {
    const doctors = await User.findAll({
      where: {
        role: 'doctor',
        is_verified: true
      },
      attributes: { exclude: ['password'] },
      include: [
        { model: DoctorProfile, as: 'doctor_profile' }
      ]
    });

    res.status(200).json(doctors);
  } catch (error) {
    console.error('Get verified doctors error:', error);
    res.status(500).json({ message: 'Server error fetching doctors' });
  }
};

// @desc    Get single doctor profile
// @route   GET /api/users/doctors/:id
// @access  Private
exports.getDoctorById = async (req, res) => {
  try {
    const doctor = await User.findOne({
      where: {
        id: req.params.id,
        role: 'doctor'
      },
      attributes: { exclude: ['password'] },
      include: [
        { model: DoctorProfile, as: 'doctor_profile' }
      ]
    });

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.status(200).json(doctor);
  } catch (error) {
    console.error('Get doctor by id error:', error);
    res.status(500).json({ message: 'Server error fetching doctor' });
  }
};

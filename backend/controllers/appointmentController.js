const { Appointment, User, DoctorProfile, PatientProfile } = require('../models');
const { processPayment } = require('../utils/paymentMock');

// @desc    Create an appointment slot
// @route   POST /api/appointments
// @access  Private (Patient)
exports.createAppointment = async (req, res) => {
  try {
    const { doctor_id, appointment_date, appointment_time, notes, payment_method, amount } = req.body;
    const patient_id = req.user.id;

    // Optional: check availability here against DoctorProfile.availability JSON

    // Run Mock Payment Processing
    const paymentResult = await processPayment(amount || 500, payment_method || 'telebirr', req.user.phone_number || '0900000000');

    if (!paymentResult.success) {
      return res.status(400).json({ message: 'Payment failed', details: paymentResult.message });
    }

    const appointment = await Appointment.create({
      patient_id,
      doctor_id,
      appointment_date,
      appointment_time,
      notes,
      status: 'scheduled',
      payment_status: 'paid', // Update based on mock success
      payment_method: payment_method || 'telebirr',
      transaction_id: paymentResult.transactionId
    });

    res.status(201).json({ message: 'Appointment booked successfully', appointment });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ message: 'Server error booking appointment' });
  }
};

// @desc    Get user's appointments
// @route   GET /api/appointments
// @access  Private
exports.getAppointments = async (req, res) => {
  try {
    const { role, id } = req.user;
    
    let whereClause = {};
    if (role === 'patient') {
      whereClause.patient_id = id;
    } else if (role === 'doctor') {
      whereClause.doctor_id = id;
    }

    const appointments = await Appointment.findAll({
      where: whereClause,
      include: [
        { model: User, as: 'Patient', attributes: ['id', 'name', 'phone_number'], include: [{ model: PatientProfile, as: 'patient_profile' }] },
        { model: User, as: 'Doctor', attributes: ['id', 'name'], include: [{ model: DoctorProfile, as: 'doctor_profile' }] }
      ],
      order: [['appointment_date', 'ASC'], ['appointment_time', 'ASC']]
    });

    res.status(200).json(appointments);
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ message: 'Server error fetching appointments' });
  }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id/status
// @access  Private (Doctor or Admin)
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, payment_status } = req.body;

    const appointment = await Appointment.findByPk(id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    // Authorization check (simplified)
    if (req.user.role === 'patient') return res.status(403).json({ message: 'Patients cannot change status' });

    if (status) appointment.status = status;
    if (payment_status) appointment.payment_status = payment_status;

    await appointment.save();

    res.status(200).json({ message: 'Appointment updated successfully', appointment });
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({ message: 'Server error updating appointment' });
  }
};

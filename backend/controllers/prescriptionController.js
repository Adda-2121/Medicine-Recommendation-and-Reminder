const { Prescription, Schedule, Reminder, Consultation, User } = require('../models');

// @desc    Create a prescription and parse schedules
// @route   POST /api/prescriptions
// @access  Private (Doctor)
exports.createPrescription = async (req, res) => {
  try {
    const { patient_id, consultation_id, diagnosis, notes, medicines } = req.body;
    const doctor_id = req.user.id;

    if (req.user.role !== 'doctor') {
      return res.status(403).json({ message: 'Only doctors can write prescriptions' });
    }

    // Wrap in transaction if needed, simplified for clarity
    const prescription = await Prescription.create({
      patient_id,
      doctor_id,
      consultation_id: consultation_id || null,
      diagnosis,
      notes
    });

    if (medicines && Array.isArray(medicines)) {
      for (const med of medicines) {
        // med structure: { medicine_id OR medicine_name, dose, frequency, duration_days, start_date, times_per_day: ["08:00"] }
        const startDate = new Date(med.start_date || new Date().toISOString().split('T')[0]);
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + (med.duration_days || 1));

        const schedule = await Schedule.create({
          prescription_id: prescription.id,
          patient_id: patient_id,
          medicine_id: med.medicine_id || null,
          medicine_name: med.medicine_name || null,
          dose: med.dose,
          frequency: med.frequency,
          duration_days: med.duration_days || 1,
          start_date: startDate.toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0],
          times_per_day: med.times_per_day || [] // Array of time strings
        });

        // Immediately expand schedules into pending Reminders for the backend engine
        for (let day = 0; day < schedule.duration_days; day++) {
          const reminderDate = new Date(startDate);
          reminderDate.setDate(reminderDate.getDate() + day);
          
          for (const timeStr of schedule.times_per_day) {
            const [hours, minutes] = timeStr.split(':');
            reminderDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

            await Reminder.create({
              schedule_id: schedule.id,
              patient_id,
              reminder_type: 'medicine',
              description: `Take ${schedule.dose} of ${schedule.medicine_name || 'medicine'} (${schedule.frequency})`,
              scheduled_time: reminderDate,
              status: 'pending'
            });
          }
        }
      }
    }

    res.status(201).json({ message: 'Prescription created successfully', prescription });
  } catch (error) {
    console.error('Create prescription error:', error);
    res.status(500).json({ message: 'Server error creating prescription' });
  }
};

// @desc    Get prescriptions
// @route   GET /api/prescriptions
// @access  Private
exports.getPrescriptions = async (req, res) => {
  try {
    const { role, id } = req.user;
    
    let whereClause = {};
    if (role === 'patient') {
      whereClause.patient_id = id;
    } else if (role === 'doctor') {
      whereClause.doctor_id = id;
    }

    const prescriptions = await Prescription.findAll({
      where: whereClause,
      include: [
        { model: Schedule },
        { model: User, as: 'Patient', attributes: ['name'] },
        { model: User, as: 'Doctor', attributes: ['name'] }
      ],
      order: [['created_at', 'DESC']]
    });

    res.status(200).json(prescriptions);
  } catch (error) {
    console.error('Get prescriptions error:', error);
    res.status(500).json({ message: 'Server error fetching prescriptions' });
  }
};

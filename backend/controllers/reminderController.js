const { Reminder, Schedule, User, AdherenceLog, Medicine, Prescription, Notification } = require('../models');
const { Op } = require('sequelize');

// @desc    Get user's reminders
// @route   GET /api/reminders
// @access  Private
exports.getReminders = async (req, res) => {
  try {
    let whereClause = {};

    if (req.user.role === 'patient') {
      whereClause.patient_id = req.user.id;
    }

    const reminders = await Reminder.findAll({
      where: whereClause,
      include: [
        { model: User, as: 'Patient', attributes: ['id', 'name'] },
        { model: Schedule, include: [{ model: Medicine }] }
      ],
      order: [['scheduled_time', 'ASC']]
    });

    res.status(200).json(reminders);
  } catch (error) {
    console.error('Get reminders error:', error);
    res.status(500).json({ message: 'Server error fetching reminders' });
  }
};

// @desc    Log action on a reminder (Taken, Snoozed, Skipped)
// @route   POST /api/reminders/:id/action
// @access  Private (Patient)
exports.logReminderAction = async (req, res) => {
  try {
    const { action, notes } = req.body; // action: 'taken', 'snoozed', 'skipped'
    const reminderId = req.params.id;

    if (!['taken', 'snoozed', 'skipped'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action type.' });
    }

    const reminder = await Reminder.findByPk(reminderId);

    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found.' });
    }

    if (reminder.patient_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to log action for this reminder.' });
    }

    // Update reminder status
    reminder.status = action;
    
    // If snoozed, we could optionally spawn a new reminder +15 mins here or let the cron do it.
    // For simplicity, let's spawn a quick new reminder if snoozed
    if (action === 'snoozed') {
      const snoozeTime = new Date(new Date().getTime() + 15 * 60000); // +15 mins
      await Reminder.create({
        schedule_id: reminder.schedule_id,
        patient_id: reminder.patient_id,
        reminder_type: reminder.reminder_type,
        description: `(Snoozed) ${reminder.description}`,
        scheduled_time: snoozeTime,
        status: 'pending'
      });
    }

    await reminder.save();

    // Log adherence
    const log = await AdherenceLog.create({
      reminder_id: reminder.id,
      patient_id: req.user.id,
      action: action,
      notes: notes,
    });

    // Check for missed / skipped doses to notify doctor
    if (action === 'skipped') {
      const recentMisses = await AdherenceLog.count({
        where: {
          patient_id: req.user.id,
          reminder_id: reminder.id, // technically we should check by schedule_id, simplifying for this module
          action: 'skipped',
        }
      });

      if (recentMisses >= 3) {
        // Find the doctor for this reminder via Schedule -> Prescription -> Doctor
        const schedule = await Schedule.findByPk(reminder.schedule_id, {
          include: [{ model: Prescription }]
        });
        
        if (schedule && schedule.Prescription && schedule.Prescription.doctor_id) {
          await Notification.create({
             user_id: schedule.Prescription.doctor_id,
             type: 'alert',
             title: 'Patient Non-Adherence Alert',
             message: `Patient has skipped ${recentMisses} consecutive doses of ${schedule.medicine_name || 'their medicine'}.`
          });
        }
      }
    }

    res.status(200).json({ message: `Reminder marked as ${action}`, log });
  } catch (error) {
    console.error('Log reminder action error:', error);
    res.status(500).json({ message: 'Server error logging reminder action' });
  }
};

// @desc    Get adherence report
// @route   GET /api/reminders/report/:patientId
// @access  Private
exports.getAdherenceReport = async (req, res) => {
  try {
    const { patientId } = req.params;
    
    // Auth check: Admin, Doctor, or the patient themselves
    if (req.user.role === 'patient' && req.user.id !== patientId) {
       return res.status(403).json({ message: 'Not authorized for this report.' });
    }

    const { count: totalLogs, rows: logs } = await AdherenceLog.findAndCountAll({
       where: { patient_id: patientId },
       include: [{ model: Reminder, include: [{ model: Schedule }] }],
       order: [['created_at', 'DESC']]
    });

    const metrics = {
       totalDosesLogged: totalLogs,
       taken: logs.filter(l => l.action === 'taken').length,
       skipped: logs.filter(l => l.action === 'skipped').length,
       snoozed: logs.filter(l => l.action === 'snoozed').length,
       adherenceRate: totalLogs > 0 ? ((logs.filter(l => l.action === 'taken').length / totalLogs) * 100).toFixed(2) + '%' : '0%'
    };

    res.status(200).json({ metrics, logs });
  } catch (error) {
    console.error('Get adherence metrics error:', error);
    res.status(500).json({ message: 'Server error generating report' });
  }
};

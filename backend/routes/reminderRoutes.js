const express = require('express');
const { getReminders, logReminderAction, getAdherenceReport } = require('../controllers/reminderController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.route('/')
  .get(protect, getReminders);

router.route('/:id/action')
  .post(protect, logReminderAction);

router.route('/report/:patientId')
  .get(protect, getAdherenceReport);

module.exports = router;

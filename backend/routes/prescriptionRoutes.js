const express = require('express');
const { createPrescription, getPrescriptions } = require('../controllers/prescriptionController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.route('/')
  .post(protect, createPrescription)
  .get(protect, getPrescriptions);

module.exports = router;

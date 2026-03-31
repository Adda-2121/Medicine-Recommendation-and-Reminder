const express = require('express');
const router = express.Router();
const { getUsers, createUser, verifyDoctor, getVerifiedDoctors, getDoctorById } = require('../controllers/userController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.route('/doctors')
  .get(protect, getVerifiedDoctors);

router.route('/doctors/:id')
  .get(protect, getDoctorById);

router.route('/')
  .get(protect, authorize('company_admin'), getUsers)
  .post(protect, authorize('company_admin'), createUser);

router.put('/:id/verify', protect, authorize('company_admin'), verifyDoctor);

module.exports = router;

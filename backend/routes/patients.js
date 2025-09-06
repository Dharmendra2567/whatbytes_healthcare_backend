const express = require('express');
const { protect } = require('../middleware/auth');
const { validatePatient } = require('../middleware/validation');
const { createPatient, getPatients, getPatient, updatePatient, deletePatient } = require('../controllers/patientController');

const router = express.Router();

router.route('/')
  .post(protect, validatePatient, createPatient)
  .get(protect, getPatients);

router.route('/:id')
  .get(protect, getPatient)
  .put(protect, validatePatient, updatePatient)
  .delete(protect, deletePatient);

module.exports = router;

const express = require("express");
const {
  createDoctor,
  getDoctors,
  getDoctor,
  updateDoctor,
  deleteDoctor,
} = require("../controllers/doctorController");
const { protect } = require("../middleware/auth");
const {
  doctorValidation,
  validateObjectId,
} = require("../middleware/validation");

const router = express.Router();

// Apply authentication to all routes
router.use(protect);

// @route   POST /api/doctors
// @desc    Create a new doctor
// @access  Private
router.post("/", doctorValidation, createDoctor);

// @route   GET /api/doctors
// @desc    Get all doctors
// @access  Private
router.get("/", getDoctors);

// @route   GET /api/doctors/:id
// @desc    Get a specific doctor by ID
// @access  Private
router.get("/:id", validateObjectId, getDoctor);

// @route   PUT /api/doctors/:id
// @desc    Update doctor details
// @access  Private
router.put("/:id", validateObjectId, updateDoctor);

// @route   DELETE /api/doctors/:id
// @desc    Delete a doctor record
// @access  Private
router.delete("/:id", validateObjectId, deleteDoctor);

module.exports = router;

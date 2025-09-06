const express = require("express");
const {
  createMapping,
  getMappings,
  getPatientDoctors,
  updateMapping,
  deleteMapping,
} = require("../controllers/mappingController");
const { protect } = require("../middleware/auth");
const {
  mappingValidation,
  validateObjectId,
  validatePatientId,
} = require("../middleware/validation");

const router = express.Router();

// Apply authentication to all routes
router.use(protect);

// @route   POST /api/mappings
// @desc    Assign a doctor to a patient
// @access  Private
router.post("/", mappingValidation, createMapping);

// @route   GET /api/mappings
// @desc    Get all patient-doctor mappings
// @access  Private
router.get("/", getMappings);

// @route   GET /api/mappings/:patientId
// @desc    Get all doctors assigned to a specific patient
// @access  Private
router.get("/:patientId", validatePatientId, getPatientDoctors);

// @route   PUT /api/mappings/:id
// @desc    Update a patient-doctor mapping
// @access  Private
router.put("/:id", validateObjectId, updateMapping);

// @route   DELETE /api/mappings/:id
// @desc    Remove a doctor from a patient
// @access  Private
router.delete("/:id", validateObjectId, deleteMapping);

module.exports = router;

const Mapping = require('../models/Mapping');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');

// @desc    Assign a doctor to a patient
// @route   POST /api/mappings
// @access  Private
const createMapping = async (req, res, next) => {
  try {
    const { patient, doctor, ...rest } = req.body;

    // Check if patient exists and belongs to the authenticated user
    const existingPatient = await Patient.findOne({
      _id: patient,
      createdBy: req.user.id,
      isActive: true,
    });

    if (!existingPatient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found or not authorized",
      });
    }

    // Check if doctor exists
    const existingDoctor = await Doctor.findOne({
      _id: doctor,
      isActive: true,
    });

    if (!existingDoctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    // Check if this specific patient-doctor mapping already exists and is active
    const existingMapping = await Mapping.findOne({
      patient,
      doctor,
      createdBy: req.user.id,
      isActive: true,
    });

    if (existingMapping) {
      return res.status(400).json({
        success: false,
        message: "This patient is already assigned to this doctor",
      });
    }

    const mapping = await Mapping.create({
      patient,
      doctor,
      assignedBy: req.user.id,
      ...rest,
    });

    res.status(201).json({
      success: true,
      message: "Patient assigned to doctor successfully",
      data: { mapping },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all patient-doctor mappings created by authenticated user
// @route   GET /api/mappings
// @access  Private
const getMappings = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = {
      createdBy: req.user.id,
      isActive: true,
    };

    // Add search functionality for patient/doctor names
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, "i");
      const patients = await Patient.find({ createdBy: req.user.id, name: searchRegex }).select('_id');
      const doctors = await Doctor.find({ name: searchRegex }).select('_id');

      query.$or = [
        { patient: { $in: patients.map(p => p._id) } },
        { doctor: { $in: doctors.map(d => d._id) } },
      ];
    }

    const mappings = await Mapping.find(query)
      .populate("patient", "name email phone")
      .populate("doctor", "name specialization email")
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Mapping.countDocuments(query);

    res.status(200).json({
      success: true,
      message: "Mappings fetched successfully",
      data: {
        mappings,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          limit,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all doctors assigned to a specific patient by authenticated user
// @route   GET /api/mappings/:patientId
// @access  Private
const getPatientDoctors = async (req, res, next) => {
  try {
    const { patientId } = req.params;

    // Check if patient exists and belongs to the authenticated user
    const existingPatient = await Patient.findOne({
      _id: patientId,
      createdBy: req.user.id,
      isActive: true,
    });

    if (!existingPatient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found or not authorized",
      });
    }

    const mappings = await Mapping.find({
      patient: patientId,
      createdBy: req.user.id,
      isActive: true,
    }).populate("doctor", "name specialization email phone");

    if (!mappings || mappings.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No doctors assigned to this patient",
      });
    }

    res.status(200).json({
      success: true,
      message: "Doctors for patient fetched successfully",
      data: { doctors: mappings.map((mapping) => mapping.doctor) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a patient-doctor mapping
// @route   PUT /api/mappings/:id
// @access  Private
const updateMapping = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { patient, doctor, ...rest } = req.body;

    // Ensure patient and doctor fields are not updated directly through this route if they are part of the core mapping identifier
    if (patient || doctor) {
      return res.status(400).json({
        success: false,
        message: "Patient or doctor cannot be changed directly via this update route. Please delete and create a new mapping.",
      });
    }

    const mapping = await Mapping.findOne({
      _id: id,
      createdBy: req.user.id,
      isActive: true,
    });

    if (!mapping) {
      return res.status(404).json({
        success: false,
        message: "Mapping not found or not authorized",
      });
    }

    const updatedMapping = await Mapping.findByIdAndUpdate(
      id,
      { $set: rest },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Mapping updated successfully",
      data: { mapping: updatedMapping },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a doctor from a patient (soft delete)
// @route   DELETE /api/mappings/:id
// @access  Private
const deleteMapping = async (req, res, next) => {
  try {
    const { id } = req.params;

    const mapping = await Mapping.findOne({
      _id: id,
      createdBy: req.user.id,
      isActive: true,
    });

    if (!mapping) {
      return res.status(404).json({
        success: false,
        message: "Mapping not found or not authorized",
      });
    }

    // Soft delete by setting isActive to false
    mapping.isActive = false;
    await mapping.save();

    res.status(200).json({
      success: true,
      message: "Mapping removed successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createMapping,
  getMappings,
  getPatientDoctors,
  updateMapping,
  deleteMapping,
};

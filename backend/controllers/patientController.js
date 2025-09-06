const Patient = require("../models/Patient");

// @desc    Create a new patient
// @route   POST /api/patients
// @access  Private
const createPatient = async (req, res, next) => {
  try {
    // Add the authenticated user as creator
    req.body.createdBy = req.user.id;

    // Check if patient with same email already exists for this user
    const existingPatient = await Patient.findOne({
      email: req.body.email,
      createdBy: req.user.id,
      isActive: true,
    });

    if (existingPatient) {
      return res.status(400).json({
        success: false,
        message: "Patient with this email already exists",
      });
    }

    const patient = await Patient.create(req.body);

    res.status(201).json({
      success: true,
      message: "Patient created successfully",
      data: { patient },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all patients created by authenticated user
// @route   GET /api/patients
// @access  Private
const getPatients = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build query
    const query = {
      createdBy: req.user.id,
      isActive: true,
    };

    // Add search functionality
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, "i");
      query.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { phone: searchRegex },
      ];
    }

    // Add gender filter
    if (req.query.gender) {
      query.gender = req.query.gender;
    }

    // Add blood type filter
    if (req.query.bloodType) {
      query.bloodType = req.query.bloodType;
    }

    const patients = await Patient.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .select("-medicalHistory -insuranceInfo"); // Exclude sensitive fields from list

    const total = await Patient.countDocuments(query);

    res.status(200).json({
      success: true,
      message: "Patients fetched successfully",
      data: {
        patients,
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

// @desc    Get a specific patient by ID
// @route   GET /api/patients/:id
// @access  Private
const getPatient = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({
      _id: req.params.id,
      createdBy: req.user.id,
      isActive: true,
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Patient fetched successfully",
      data: { patient },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update patient details
// @route   PUT /api/patients/:id
// @access  Private
const updatePatient = async (req, res, next) => {
  try {
    // Remove fields that shouldn't be updated
    const fieldsToRemove = ["createdBy", "createdAt", "_id"];
    fieldsToRemove.forEach((field) => delete req.body[field]);

    const patient = await Patient.findOne({
      _id: req.params.id,
      createdBy: req.user.id,
      isActive: true,
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // Check if email is being changed and if it conflicts
    if (req.body.email && req.body.email !== patient.email) {
      const existingPatient = await Patient.findOne({
        email: req.body.email,
        createdBy: req.user.id,
        isActive: true,
        _id: { $ne: req.params.id },
      });

      if (existingPatient) {
        return res.status(400).json({
          success: false,
          message: "Another patient with this email already exists",
        });
      }
    }

    const updatedPatient = await Patient.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Patient updated successfully",
      data: { patient: updatedPatient },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a patient record (soft delete)
// @route   DELETE /api/patients/:id
// @access  Private
const deletePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({
      _id: req.params.id,
      createdBy: req.user.id,
      isActive: true,
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // Soft delete by setting isActive to false
    patient.isActive = false;
    await patient.save();

    res.status(200).json({
      success: true,
      message: "Patient deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPatient,
  getPatients,
  getPatient,
  updatePatient,
  deletePatient,
};

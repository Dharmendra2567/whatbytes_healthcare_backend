const Doctor = require("../models/Doctor");

// @desc    Create a new doctor
// @route   POST /api/doctors
// @access  Private
const createDoctor = async (req, res, next) => {
  try {
    // Check if doctor with same email already exists
    const existingDoctor = await Doctor.findOne({
      email: req.body.email,
      isActive: true,
    });

    if (existingDoctor) {
      return res.status(400).json({
        success: false,
        message: "Doctor with this email already exists",
      });
    }

    // Check if doctor with same license number already exists
    const existingLicense = await Doctor.findOne({
      licenseNumber: req.body.licenseNumber.toUpperCase(),
      isActive: true,
    });

    if (existingLicense) {
      return res.status(400).json({
        success: false,
        message: "Doctor with this license number already exists",
      });
    }

    const doctor = await Doctor.create(req.body);

    res.status(201).json({
      success: true,
      message: "Doctor created successfully",
      data: { doctor },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Private
const getDoctors = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build query
    const query = { isActive: true };

    // Add search functionality
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, "i");
      query.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { specialization: searchRegex },
        { "hospitalAffiliation.name": searchRegex },
      ];
    }

    // Add specialization filter
    if (req.query.specialization) {
      query.specialization = req.query.specialization;
    }

    // Add experience filter
    if (req.query.minExperience) {
      query.experience = { $gte: parseInt(req.query.minExperience) };
    }

    // Add consultation fee range filter
    if (req.query.minFee || req.query.maxFee) {
      query.consultationFee = {};
      if (req.query.minFee) {
        query.consultationFee.$gte = parseFloat(req.query.minFee);
      }
      if (req.query.maxFee) {
        query.consultationFee.$lte = parseFloat(req.query.maxFee);
      }
    }

    // Sort options
    let sortOption = { createdAt: -1 }; // Default sort
    if (req.query.sortBy) {
      const sortBy = req.query.sortBy;
      const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;

      if (
        [
          "name",
          "specialization",
          "experience",
          "consultationFee",
          "rating.average",
        ].includes(sortBy)
      ) {
        sortOption = { [sortBy]: sortOrder };
      }
    }

    const doctors = await Doctor.find(query)
      .sort(sortOption)
      .limit(limit)
      .skip(skip)
      .select("-__v"); // Exclude version field

    const total = await Doctor.countDocuments(query);

    res.status(200).json({
      success: true,
      message: "Doctors fetched successfully",
      data: {
        doctors,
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

// @desc    Get a specific doctor by ID
// @route   GET /api/doctors/:id
// @access  Private
const getDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Doctor fetched successfully",
      data: { doctor },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update doctor details
// @route   PUT /api/doctors/:id
// @access  Private
const updateDoctor = async (req, res, next) => {
  try {
    // Remove fields that shouldn't be updated
    const fieldsToRemove = ["createdAt", "_id", "rating"];
    fieldsToRemove.forEach((field) => delete req.body[field]);

    const doctor = await Doctor.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    // Check if email is being changed and if it conflicts
    if (req.body.email && req.body.email !== doctor.email) {
      const existingDoctor = await Doctor.findOne({
        email: req.body.email,
        isActive: true,
        _id: { $ne: req.params.id },
      });

      if (existingDoctor) {
        return res.status(400).json({
          success: false,
          message: "Another doctor with this email already exists",
        });
      }
    }

    // Check if license number is being changed and if it conflicts
    if (
      req.body.licenseNumber &&
      req.body.licenseNumber.toUpperCase() !== doctor.licenseNumber
    ) {
      const existingLicense = await Doctor.findOne({
        licenseNumber: req.body.licenseNumber.toUpperCase(),
        isActive: true,
        _id: { $ne: req.params.id },
      });

      if (existingLicense) {
        return res.status(400).json({
          success: false,
          message: "Another doctor with this license number already exists",
        });
      }
    }

    const updatedDoctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Doctor updated successfully",
      data: { doctor: updatedDoctor },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a doctor record (soft delete)
// @route   DELETE /api/doctors/:id
// @access  Private
const deleteDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    // Soft delete by setting isActive to false
    doctor.isActive = false;
    await doctor.save();

    res.status(200).json({
      success: true,
      message: "Doctor deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createDoctor,
  getDoctors,
  getDoctor,
  updateDoctor,
  deleteDoctor,
};

const mongoose = require("mongoose");

const mappingSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Patient",
    required: [true, "Patient ID is required"],
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Doctor",
    required: [true, "Doctor ID is required"],
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  assignmentDate: {
    type: Date,
    default: Date.now,
    required: true,
  },
  status: {
    type: String,
    enum: ["active", "inactive", "completed", "cancelled"],
    default: "active",
  },
  appointmentType: {
    type: String,
    enum: [
      "consultation",
      "follow_up",
      "emergency",
      "routine_checkup",
      "surgery",
      "diagnostic",
    ],
    default: "consultation",
  },
  appointmentDate: {
    type: Date,
    validate: {
      validator: function (value) {
        return !value || value >= new Date();
      },
      message: "Appointment date must be in the future",
    },
  },
  appointmentTime: {
    type: String,
    match: [
      /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
      "Please provide time in HH:MM format",
    ],
  },
  priority: {
    type: String,
    enum: ["low", "medium", "high", "urgent"],
    default: "medium",
  },
  reasonForAssignment: {
    type: String,
    required: [true, "Reason for assignment is required"],
    maxlength: [500, "Reason cannot exceed 500 characters"],
  },
  notes: {
    type: String,
    maxlength: [1000, "Notes cannot exceed 1000 characters"],
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Compound index to prevent duplicate active mappings for the same patient-doctor pair
mappingSchema.index(
  { patient: 1, doctor: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "active" },
    name: "unique_active_patient_doctor_mapping",
  }
);

// Other indexes for better query performance
mappingSchema.index({ patient: 1, isActive: 1 });
mappingSchema.index({ doctor: 1, isActive: 1 });
mappingSchema.index({ assignedBy: 1 });
mappingSchema.index({ appointmentDate: 1, status: 1 });

// Update the updatedAt field before saving
mappingSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for formatted appointment datetime
mappingSchema.virtual("appointmentDateTime").get(function () {
  if (this.appointmentDate && this.appointmentTime) {
    const [hours, minutes] = this.appointmentTime.split(":");
    const datetime = new Date(this.appointmentDate);
    datetime.setHours(parseInt(hours), parseInt(minutes));
    return datetime;
  }
  return null;
});

// Populate patient and doctor details by default
mappingSchema.pre(/^find/, function (next) {
  this.populate({
    path: "patient",
    select: "name email phone dateOfBirth gender bloodType",
  })
    .populate({
      path: "doctor",
      select: "name email phone specialization licenseNumber consultationFee",
    })
    .populate({
      path: "assignedBy",
      select: "name email",
    });
  next();
});

module.exports = mongoose.model("Mapping", mappingSchema);

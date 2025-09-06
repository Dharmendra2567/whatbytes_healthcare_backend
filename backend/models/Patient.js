const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, unique: true },
  phone: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  gender: { type: String, required: true, enum: ["male", "female", "other"] },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
  },
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String,
  },
  medicalHistory: {
    allergies: [String],
    medications: [String],
    chronicConditions: [String],
    surgeries: [String],
  },
  bloodType: { type: String, enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"], required: true },
  insuranceInfo: {
    provider: String,
    policyNumber: String,
    groupNumber: String,
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Indexes
patientSchema.index({ createdBy: 1, isActive: 1 });
patientSchema.index({ email: 1 });

module.exports = mongoose.model("Patient", patientSchema);

const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Doctor name is required"],
    trim: true,
    maxlength: [100, "Name cannot be more than 100 characters"],
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      "Please provide a valid email",
    ],
  },
  phone: {
    type: String,
    required: [true, "Phone number is required"],
    match: [/^[\+]?[1-9][\d]{0,15}$/, "Please provide a valid phone number"],
  },
  specialization: {
    type: String,
    required: [true, "Specialization is required"],
    enum: [
      "cardiology",
      "dermatology",
      "endocrinology",
      "gastroenterology",
      "neurology",
      "oncology",
      "orthopedics",
      "pediatrics",
      "psychiatry",
      "radiology",
      "surgery",
      "urology",
      "general_medicine",
      "gynecology",
      "ophthalmology",
      "dentistry",
      "anesthesiology",
      "emergency_medicine",
    ],
  },
  licenseNumber: {
    type: String,
    required: [true, "Medical license number is required"],
    unique: true,
    uppercase: true,
  },
  experience: {
    type: Number,
    required: [true, "Years of experience is required"],
    min: [0, "Experience cannot be negative"],
    max: [60, "Experience cannot exceed 60 years"],
  },
  qualifications: {
    degree: {
      type: String,
      required: [true, "Medical degree is required"],
    },
    university: {
      type: String,
      required: [true, "University name is required"],
    },
    yearOfGraduation: {
      type: Number,
      required: [true, "Year of graduation is required"],
      min: [1950, "Year must be after 1950"],
      max: [new Date().getFullYear(), "Year cannot be in the future"],
    },
    certifications: [String],
  },
  hospitalAffiliation: {
    name: {
      type: String,
      required: [true, "Hospital name is required"],
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    department: String,
  },
  consultationFee: {
    type: Number,
    required: [true, "Consultation fee is required"],
    min: [0, "Fee cannot be negative"],
  },
  availability: {
    days: [
      {
        type: String,
        enum: [
          "monday",
          "tuesday",
          "wednesday",
          "thursday",
          "friday",
          "saturday",
          "sunday",
        ],
      },
    ],
    timeSlots: [
      {
        startTime: String, // Format: "HH:MM"
        endTime: String, // Format: "HH:MM"
      },
    ],
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: [0, "Rating cannot be negative"],
      max: [5, "Rating cannot exceed 5"],
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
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

// Update the updatedAt field before saving
doctorSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// Create indexes for better query performance
doctorSchema.index({ specialization: 1, isActive: 1 });
doctorSchema.index({ licenseNumber: 1 });
doctorSchema.index({ email: 1 });

module.exports = mongoose.model("Doctor", doctorSchema);

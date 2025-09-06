const { body, param, validationResult } = require("express-validator");

// Handle validation results
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation errors",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
        value: error.value,
      })),
    });
  }
  next();
};

// Auth validation rules
const registerValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),

  body("email")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),

  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "Password must contain at least one lowercase letter, one uppercase letter, and one number"
    ),

  handleValidationErrors,
];

const loginValidation = [
  body("email")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),

  body("password").notEmpty().withMessage("Password is required"),

  handleValidationErrors,
];

// Patient validation rules
const patientValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Patient name is required")
    .isLength({ max: 100 })
    .withMessage("Name cannot exceed 100 characters"),

  body("email")
    .optional()
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),

  body("phone")
    .optional()
    .matches(/^[\+]?[1-9][\d]{0,15}$/)
    .withMessage("Please provide a valid phone number"),

  body("dateOfBirth")
    .optional()
    .isISO8601()
    .withMessage("Please provide a valid date")
    .custom((value) => {
      if (value && new Date(value) >= new Date()) {
        throw new Error("Date of birth must be in the past");
      }
      return true;
    }),

  body("gender")
    .optional()
    .isIn(["male", "female", "other"])
    .withMessage("Gender must be male, female, or other"),

  body("bloodType")
    .optional()
    .isIn(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])
    .withMessage("Please provide a valid blood type"),

  body("address.street").optional().notEmpty().withMessage("Street address is required"),

  body("address.city").optional().notEmpty().withMessage("City is required"),

  body("address.state").optional().notEmpty().withMessage("State is required"),

  body("address.zipCode").optional().notEmpty().withMessage("Zip code is required"),

  body("address.country").optional().notEmpty().withMessage("Country is required"),

  body("emergencyContact.name")
    .optional()
    .notEmpty()
    .withMessage("Emergency contact name is required"),

  body("emergencyContact.phone")
    .optional()
    .matches(/^[\+]?[1-9][\d]{0,15}$/)
    .withMessage("Please provide a valid emergency contact phone"),

  body("emergencyContact.relationship")
    .optional()
    .notEmpty()
    .withMessage("Emergency contact relationship is required"),

  handleValidationErrors,
];

// Doctor validation rules
const doctorValidation = [
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Doctor name is required")
    .isLength({ max: 100 })
    .withMessage("Name cannot exceed 100 characters"),

  body("email")
    .optional()
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),

  body("phone")
    .optional()
    .matches(/^[\+]?[1-9][\d]{0,15}$/)
    .withMessage("Please provide a valid phone number"),

  body("specialization")
    .optional()
    .isIn([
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
    ])
    .withMessage("Please provide a valid specialization"),

  body("licenseNumber")
    .optional()
    .notEmpty()
    .withMessage("License number is required")
    .isAlphanumeric()
    .withMessage("License number should contain only letters and numbers"),

  body("experience")
    .optional()
    .isInt({ min: 0, max: 60 })
    .withMessage("Experience must be between 0 and 60 years"),

  body("qualifications.degree")
    .optional()
    .notEmpty()
    .withMessage("Medical degree is required"),

  body("qualifications.university")
    .optional()
    .notEmpty()
    .withMessage("University name is required"),

  body("qualifications.yearOfGraduation")
    .optional()
    .isInt({ min: 1950, max: new Date().getFullYear() })
    .withMessage("Year of graduation must be between 1950 and current year"),

  body("hospitalAffiliation.name")
    .optional()
    .notEmpty()
    .withMessage("Hospital name is required"),

  body("consultationFee")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Consultation fee must be a positive number"),

  handleValidationErrors,
];

// Mapping validation rules
const mappingValidation = [
  body("patient").isMongoId().withMessage("Please provide a valid patient ID"),

  body("doctor").isMongoId().withMessage("Please provide a valid doctor ID"),

  body("appointmentType")
    .optional()
    .isIn([
      "consultation",
      "follow_up",
      "emergency",
      "routine_checkup",
      "surgery",
      "diagnostic",
    ])
    .withMessage("Invalid appointment type"),

  body("appointmentDate")
    .optional()
    .isISO8601()
    .withMessage("Please provide a valid appointment date")
    .custom((value) => {
      if (value && new Date(value) < new Date()) {
        throw new Error("Appointment date must be in the future");
      }
      return true;
    }),

  body("appointmentTime")
    .optional()
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage("Please provide time in HH:MM format"),

  body("priority")
    .optional()
    .isIn(["low", "medium", "high", "urgent"])
    .withMessage("Priority must be low, medium, high, or urgent"),

  body("reasonForAssignment")
    .notEmpty()
    .withMessage("Reason for assignment is required")
    .isLength({ max: 500 })
    .withMessage("Reason cannot exceed 500 characters"),

  body("notes")
    .optional()
    .isLength({ max: 1000 })
    .withMessage("Notes cannot exceed 1000 characters"),

  handleValidationErrors,
];

// ID parameter validation
const validateObjectId = [
  param("id").isMongoId().withMessage("Please provide a valid ID"),

  handleValidationErrors,
];

const validatePatientId = [
  param("patientId")
    .isMongoId()
    .withMessage("Please provide a valid patient ID"),

  handleValidationErrors,
];

module.exports = {
  registerValidation,
  loginValidation,
  validatePatient: patientValidation,
  doctorValidation,
  mappingValidation,
  validateObjectId,
  validatePatientId,
  handleValidationErrors,
};

// middleware/validation.js
// Server-side validation — the frontend validates for UX, this validates for TRUST.
// Every rule from the frontend is re-checked here because a request can bypass the browser entirely.

const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const VALID_GENDERS = ['Male', 'Female', 'Other'];
const VALID_AVAILABILITY = ['Available', 'Not Available'];

const NAME_REGEX = /^[A-Za-z\s.'-]{2,100}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[0-9]{10}$/; // adjust for your country's format if needed

function calculateAge(dobString) {
  const dob = new Date(dobString);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

function validateDonor(req, res, next) {
  const errors = {};
  const body = req.body || {};

  const {
    full_name,
    date_of_birth,
    gender,
    blood_group,
    mobile_number,
    email,
    city,
    area,
    last_donation_date,
    availability_status,
    emergency_contact,
    consent,
  } = body;

  // Full name
  if (!full_name || typeof full_name !== 'string' || !full_name.trim()) {
    errors.full_name = 'Full name is required.';
  } else if (!NAME_REGEX.test(full_name.trim())) {
    errors.full_name = 'Full name contains invalid characters.';
  }

  // Date of birth
  if (!date_of_birth) {
    errors.date_of_birth = 'Date of birth is required.';
  } else if (isNaN(Date.parse(date_of_birth))) {
    errors.date_of_birth = 'Date of birth is invalid.';
  } else if (calculateAge(date_of_birth) < 18) {
    errors.date_of_birth = 'Donor must be at least 18 years old.';
  }

  // Gender
  if (!gender || !VALID_GENDERS.includes(gender)) {
    errors.gender = 'A valid gender selection is required.';
  }

  // Blood group
  if (!blood_group || !VALID_BLOOD_GROUPS.includes(blood_group)) {
    errors.blood_group = 'A valid blood group is required.';
  }

  // Mobile number
  if (!mobile_number || !MOBILE_REGEX.test(String(mobile_number).trim())) {
    errors.mobile_number = 'A valid 10-digit mobile number is required.';
  }

  // Email
  if (!email || !EMAIL_REGEX.test(String(email).trim())) {
    errors.email = 'A valid email address is required.';
  }

  // City
  if (!city || !String(city).trim()) {
    errors.city = 'City is required.';
  }

  // Last donation date (optional, but must be a valid date and not in the future if provided)
  if (last_donation_date && isNaN(Date.parse(last_donation_date))) {
    errors.last_donation_date = 'Last donation date is invalid.';
  } else if (last_donation_date && new Date(last_donation_date) > new Date()) {
    errors.last_donation_date = 'Last donation date cannot be in the future.';
  }

  // Availability status
  if (availability_status && !VALID_AVAILABILITY.includes(availability_status)) {
    errors.availability_status = 'Invalid availability status.';
  }

  // Emergency contact
  if (!emergency_contact || !MOBILE_REGEX.test(String(emergency_contact).trim())) {
    errors.emergency_contact = 'A valid 10-digit emergency contact number is required.';
  }

  // Mobile number and emergency contact must differ
  if (
    mobile_number &&
    emergency_contact &&
    String(mobile_number).trim() === String(emergency_contact).trim()
  ) {
    errors.emergency_contact = 'Emergency contact cannot be the same as the mobile number.';
  }

  // Consent
  if (consent !== true && consent !== 'true' && consent !== 1 && consent !== '1') {
    errors.consent = 'Consent is required to register as a donor.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, message: 'Validation failed.', errors });
  }

  // Normalize/sanitize fields onto req.body before passing to the controller
  req.body.full_name = full_name.trim();
  req.body.mobile_number = String(mobile_number).trim();
  req.body.emergency_contact = String(emergency_contact).trim();
  req.body.email = String(email).trim().toLowerCase();
  req.body.city = String(city).trim();
  req.body.area = area ? String(area).trim() : null;
  req.body.last_donation_date = last_donation_date || null;
  req.body.availability_status = availability_status || 'Available';
  req.body.consent = 1;

  next();
}

module.exports = { validateDonor };

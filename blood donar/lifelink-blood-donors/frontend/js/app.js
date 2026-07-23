// js/app.js
// Client-side validation (for a fast, friendly UX) + the fetch() call that
// sends data to the backend REST API, which re-validates and persists it.

// Change this if your backend runs on a different host/port.
const API_BASE_URL = 'http://localhost:5000/api';

const form = document.getElementById('donor-form');
const submitBtn = document.getElementById('submit-btn');
const btnLabel = submitBtn.querySelector('.btn-label');
const btnSpinner = submitBtn.querySelector('.btn-spinner');
const successMessage = document.getElementById('success-message');
const errorBanner = document.getElementById('form-error-banner');

let isSubmitting = false; // guards against duplicate/double submission

const NAME_REGEX = /^[A-Za-z\s.'-]{2,100}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[0-9]{10}$/;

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

function setFieldError(fieldName, message) {
  const input = document.getElementById(fieldName);
  const errorEl = document.getElementById(`err-${fieldName}`);
  if (errorEl) errorEl.textContent = message || '';
  if (input) input.classList.toggle('invalid', Boolean(message));
}

function clearAllErrors() {
  document.querySelectorAll('.field-error').forEach((el) => (el.textContent = ''));
  document.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
  errorBanner.hidden = true;
  errorBanner.textContent = '';
}

/**
 * Validate the form client-side. Returns { valid, values, errors }.
 * Mirrors the backend's rules so users get instant feedback,
 * but the backend re-checks everything — this is UX only, not the source of truth.
 */
function validateForm() {
  const values = {
    full_name: form.full_name.value.trim(),
    date_of_birth: form.date_of_birth.value,
    gender: form.gender.value,
    blood_group: form.blood_group.value,
    mobile_number: form.mobile_number.value.trim(),
    email: form.email.value.trim(),
    city: form.city.value.trim(),
    area: form.area.value.trim(),
    last_donation_date: form.last_donation_date.value,
    availability_status: form.availability_status.value,
    emergency_contact: form.emergency_contact.value.trim(),
    consent: form.consent.checked,
  };

  const errors = {};

  if (!values.full_name) {
    errors.full_name = 'Full name is required.';
  } else if (!NAME_REGEX.test(values.full_name)) {
    errors.full_name = 'Use letters, spaces, apostrophes, or hyphens only.';
  }

  if (!values.date_of_birth) {
    errors.date_of_birth = 'Date of birth is required.';
  } else if (calculateAge(values.date_of_birth) < 18) {
    errors.date_of_birth = 'You must be at least 18 years old to register.';
  }

  if (!values.gender) errors.gender = 'Please select a gender.';
  if (!values.blood_group) errors.blood_group = 'Please select a blood group.';

  if (!MOBILE_REGEX.test(values.mobile_number)) {
    errors.mobile_number = 'Enter a valid 10-digit mobile number.';
  }

  if (!EMAIL_REGEX.test(values.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.city) errors.city = 'City is required.';

  if (values.last_donation_date && new Date(values.last_donation_date) > new Date()) {
    errors.last_donation_date = 'This date cannot be in the future.';
  }

  if (!MOBILE_REGEX.test(values.emergency_contact)) {
    errors.emergency_contact = 'Enter a valid 10-digit emergency contact number.';
  } else if (
    MOBILE_REGEX.test(values.mobile_number) &&
    values.emergency_contact === values.mobile_number
  ) {
    errors.emergency_contact = 'This must be different from your own mobile number.';
  }

  if (!values.consent) {
    errors.consent = 'You must agree to be contacted to register.';
  }

  return { valid: Object.keys(errors).length === 0, values, errors };
}

function setLoading(loading) {
  isSubmitting = loading;
  submitBtn.disabled = loading;
  btnSpinner.hidden = !loading;
  btnLabel.textContent = loading ? 'Registering…' : 'Register as a Donor';
}

async function submitDonor(values) {
  const response = await fetch(`${API_BASE_URL}/donors`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('The server returned an unexpected response. Please try again.');
  }

  if (!response.ok) {
    const err = new Error(payload.message || 'Registration failed. Please try again.');
    err.fieldErrors = payload.errors || null;
    throw err;
  }

  return payload;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (isSubmitting) return; // prevent duplicate submissions

  clearAllErrors();
  successMessage.hidden = true;

  const { valid, values, errors } = validateForm();

  if (!valid) {
    Object.entries(errors).forEach(([field, message]) => setFieldError(field, message));
    // Focus the first invalid field for accessibility
    const firstErrorField = Object.keys(errors)[0];
    const el = document.getElementById(firstErrorField);
    if (el) el.focus();
    return;
  }

  setLoading(true);

  try {
    await submitDonor(values);

    form.reset();
    form.availability_status.value = 'Available'; // restore default select value
    successMessage.hidden = false;
    successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } catch (err) {
    if (err.fieldErrors) {
      Object.entries(err.fieldErrors).forEach(([field, message]) => setFieldError(field, message));
    }
    errorBanner.hidden = false;
    errorBanner.textContent = err.message || 'Something went wrong. Please try again.';
  } finally {
    setLoading(false);
  }
});

// Clear a field's error as soon as the user starts fixing it
form.querySelectorAll('input, select').forEach((el) => {
  el.addEventListener('input', () => setFieldError(el.name, ''));
});

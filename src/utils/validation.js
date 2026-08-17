export function validateName(value) {
  if (!value || value.trim().length < 2) return 'Name must be at least 2 characters';
  if (value.trim().length > 100) return 'Name must be 100 characters or fewer';
  return '';
}

export function validateEmail(value) {
  if (!value) return 'Email is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Invalid email address';
  return '';
}

export function validatePassword(value) {
  if (!value) return 'Password is required';
  if (value.length < 8) return 'Must be at least 8 characters';
  if (!/[A-Z]/.test(value)) return 'Must contain an uppercase letter';
  if (!/[0-9]/.test(value)) return 'Must contain a number';
  return '';
}

export function validateBio(value) {
  if (value && value.length > 500) return 'Bio must be 500 characters or fewer';
  return '';
}

export function validateAvatarUrl(value) {
  if (!value) return '';
  try { new URL(value); return ''; }
  catch { return 'Must be a valid URL'; }
}

/** Run a map of { fieldName: validateFn(value) } and return an errors object */
export function runValidators(fields) {
  const errors = {};
  for (const [key, result] of Object.entries(fields)) {
    if (result) errors[key] = result;
  }
  return errors;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister(body) {
  const errors = [];
  if (typeof body.name !== 'string' || body.name.trim().length < 2) {
    errors.push('Name must have at least 2 characters.');
  }
  if (typeof body.email !== 'string' || !emailPattern.test(body.email.trim())) {
    errors.push('Enter a valid email address.');
  }
  if (typeof body.password !== 'string' || body.password.length < 8) {
    errors.push('Password must have at least 8 characters.');
  }
  return errors;
}

export function validateLogin(body) {
  const errors = [];
  if (typeof body.email !== 'string' || !emailPattern.test(body.email.trim())) {
    errors.push('Enter a valid email address.');
  }
  if (typeof body.password !== 'string' || !body.password) {
    errors.push('Password is required.');
  }
  return errors;
}

export function validateForgotPassword(body) {
  return typeof body.email === 'string' && emailPattern.test(body.email.trim())
    ? []
    : ['Enter a valid email address.'];
}

export function validateResetPassword(body) {
  const errors = [];
  if (typeof body.email !== 'string' || !emailPattern.test(body.email.trim())) {
    errors.push('Enter a valid email address.');
  }
  if (typeof body.code !== 'string' || !/^\d{6}$/.test(body.code)) {
    errors.push('Enter the 6-digit code from your email.');
  }
  if (typeof body.password !== 'string' || body.password.length < 8) {
    errors.push('New password must have at least 8 characters.');
  }
  return errors;
}

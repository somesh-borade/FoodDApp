const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateProfile(body) {
  const errors = [];
  if (typeof body.name !== 'string' || body.name.trim().length < 2 || body.name.trim().length > 60) {
    errors.push('Name must be between 2 and 60 characters.');
  }
  if (typeof body.email !== 'string' || !emailPattern.test(body.email.trim())) {
    errors.push('Enter a valid email address.');
  }
  return errors;
}

export function validatePasswordChange(body) {
  const errors = [];
  if (typeof body.currentPassword !== 'string' || !body.currentPassword) {
    errors.push('Enter your current password.');
  }
  if (typeof body.newPassword !== 'string' || body.newPassword.length < 8) {
    errors.push('New password must have at least 8 characters.');
  }
  return errors;
}

export function validateAddress(body) {
  const errors = [];
  const requiredFields = [
    ['fullName', 'Enter the recipient name.'],
    ['addressLine1', 'Enter the street address.'],
    ['city', 'Enter the city.'],
    ['state', 'Enter the state.'],
    ['postalCode', 'Enter the postal code.'],
  ];

  for (const [field, message] of requiredFields) {
    if (typeof body[field] !== 'string' || !body[field].trim()) errors.push(message);
  }

  if (typeof body.phone !== 'string' || !/^\+?[1-9]\d{9,14}$/.test(body.phone.trim())) {
    errors.push('Enter a valid phone number with 10 to 15 digits.');
  }
  if (typeof body.postalCode === 'string' && !/^[A-Za-z0-9 -]{3,12}$/.test(body.postalCode.trim())) {
    errors.push('Enter a valid postal code.');
  }
  if (body.label !== undefined && !['Home', 'Work', 'Other'].includes(body.label)) {
    errors.push('Choose Home, Work, or Other for the address label.');
  }
  if (body.isDefault !== undefined && typeof body.isDefault !== 'boolean') {
    errors.push('Default address must be true or false.');
  }

  return errors;
}

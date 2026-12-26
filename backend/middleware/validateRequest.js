export function validateRequest(validate) {
  return (req, res, next) => {
    const errors = validate(req.body || {});
    if (errors.length) {
      return res.status(400).json({ message: errors[0], errors });
    }
    next();
  };
}

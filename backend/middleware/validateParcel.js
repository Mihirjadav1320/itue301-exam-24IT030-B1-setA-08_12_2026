module.exports = function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];

  if (!originHubId) errors.push('originHubId is required');
  if (typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    errors.push('destinationCity must be a non-empty string');
  }
  if (weightKg === undefined || weightKg === null || weightKg === '' || !Number.isFinite(Number(weightKg))) {
    errors.push('weightKg must be a number');
  }
  if (serviceType !== undefined && !['standard', 'express'].includes(serviceType)) {
    errors.push("serviceType must be 'standard' or 'express'");
  }

  if (errors.length) {
    return res.status(400).json({ success: false, message: errors.join('; '), errors });
  }
  next();
};
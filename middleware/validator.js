const validateStudent = (req, res, next) => {
  const { firstName, lastName, email, rollNumber, age, grade } = req.body;
  const errors = [];

  if (req.method === 'POST') {
    if (!firstName) errors.push('First name is required');
    if (!lastName) errors.push('Last name is required');
    if (!email) errors.push('Email is required');
    if (!rollNumber) errors.push('Roll number is required');
    if (!age) errors.push('Age is required');
    if (!grade) errors.push('Grade is required');
  }

  // Basic email pattern check
  if (email && !/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
    errors.push('Please provide a valid email address');
  }

  // Age validation
  if (age !== undefined && (isNaN(age) || age < 5)) {
    errors.push('Age must be a number and at least 5');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: errors.join(', ')
    });
  }

  next();
};

module.exports = {
  validateStudent
};

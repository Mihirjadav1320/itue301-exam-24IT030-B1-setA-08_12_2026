const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const c = await Customer.create({ name, email, password: hashed, phone, role: 'customer' });
    res.status(201).json({
      success: true,
      data: { id: c._id, name: c.name, email: c.email, phone: c.phone, role: c.role },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const c = await Customer.findOne({ email: String(email).toLowerCase() }).select('+password');
    if (!c || !(await bcrypt.compare(password, c.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: c._id, role: c.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.status(200).json({
      success: true,
      token,
      customer: { id: c._id, name: c.name, email: c.email, role: c.role },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
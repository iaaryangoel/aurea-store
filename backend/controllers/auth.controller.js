const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role: requestedRole, sellerProfile } = req.body;
  if (!name || !email || !password) { res.status(400); throw new Error('Name, email and password are required'); }

  // Only customer / seller can self-register. Admin accounts are provisioned separately.
  const role = requestedRole === 'seller' ? 'seller' : 'customer';

  if (role === 'seller') {
    if (!sellerProfile?.companyName || !sellerProfile?.companyCategory) {
      res.status(400); throw new Error('Company name and category are required for a seller account');
    }
    if (!sellerProfile?.address?.line1 || !sellerProfile?.address?.city || !sellerProfile?.address?.country) {
      res.status(400); throw new Error('Company address (line 1, city, country) is required');
    }
  }

  if (await User.findOne({ email })) { res.status(400); throw new Error('Email already registered'); }

  const user = await User.create({
    name, email, password, role,
    sellerProfile: role === 'seller' ? sellerProfile : undefined,
  });
  res.status(201).json({
    _id: user._id, name: user.name, email: user.email, role: user.role,
    sellerProfile: user.sellerProfile, token: generateToken(user._id),
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) { res.status(401); throw new Error('Invalid credentials'); }
  if (user.blocked) { res.status(403); throw new Error('Account blocked'); }
  res.json({
    _id: user._id, name: user.name, email: user.email, role: user.role,
    avatar: user.avatar, sellerProfile: user.sellerProfile, token: generateToken(user._id),
  });
});

exports.me = asyncHandler(async (req, res) => res.json(req.user));

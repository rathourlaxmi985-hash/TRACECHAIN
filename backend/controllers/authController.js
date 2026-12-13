import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';
import { VALID_ROLES, isValidEmail } from '../utils/validators.js';

export async function registerUser(req, res, next) {
  try {
    const { name, email, password, role, organization, walletAddress } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      return next(new Error('Name, email, and password are required.'));
    }

    if (!isValidEmail(email)) {
      res.status(400);
      return next(new Error('Please provide a valid email address.'));
    }

    if (String(password).length < 6) {
      res.status(400);
      return next(new Error('Password must be at least 6 characters long.'));
    }

    const assignedRole = role || 'Customer';
    if (!VALID_ROLES.includes(assignedRole)) {
      res.status(400);
      return next(new Error(`Invalid role. Allowed roles: ${VALID_ROLES.join(', ')}`));
    }

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      res.status(409);
      return next(new Error('An account with this email already exists.'));
    }

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      password,
      role: assignedRole,
      organization: organization ? String(organization).trim() : String(name).trim(),
      walletAddress: walletAddress ? String(walletAddress).trim() : null,
    });

    const token = generateToken(user._id, user.role);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organization: user.organization,
        walletAddress: user.walletAddress,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      return next(new Error('Email and password are required.'));
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!user) {
      res.status(401);
      return next(new Error('Invalid email or password.'));
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      res.status(401);
      return next(new Error('Invalid email or password.'));
    }

    const token = generateToken(user._id, user.role);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organization: user.organization,
        walletAddress: user.walletAddress,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getCurrentUser(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
}

export async function logoutUser(_req, res) {
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully. Discard JWT token on client.',
  });
}

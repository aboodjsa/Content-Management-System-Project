const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { query } = require('../config/database');
const { successResponse, errorResponse, generateToken } = require('../utils/helpers');
const logger = require('../utils/logger');

const register = async (req, res) => {
  try {
    const { username, email, password, first_name, last_name } = req.body;

    const existingEmail = await User.findByEmail(email);
    if (existingEmail) {
      return res.status(400).json(errorResponse('Email already registered'));
    }

    const existingUsername = await User.findByUsername(username);
    if (existingUsername) {
      return res.status(400).json(errorResponse('Username already taken'));
    }

    const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS) || 10);
    const password_hash = await bcrypt.hash(password, salt);
    const verification_token = generateToken();

    const user = await User.create({
      username, email, password_hash, first_name, last_name,
      role: 'subscriber', verification_token
    });

    logger.info(`New user registered: ${user.email}`);

    res.status(201).json(successResponse(
      { user, verification_token },
      'Registration successful. Please verify your email.'
    ));
  } catch (error) {
    logger.error('Registration error:', error);
    res.status(500).json(errorResponse('Registration failed'));
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json(errorResponse('Invalid email or password'));
    }

    if (!user.is_active) {
      return res.status(403).json(errorResponse('Account is deactivated'));
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json(errorResponse('Invalid email or password'));
    }

    await User.update(user.user_id, { last_login: new Date() });

    const token = jwt.sign(
      { user_id: user.user_id, username: user.username, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    const refreshToken = jwt.sign(
      { user_id: user.user_id },
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d' }
    );

    logger.info(`User logged in: ${user.email}`);

    const { password_hash, ...userWithoutPassword } = user;
    res.json(successResponse({ user: userWithoutPassword, token, refreshToken }, 'Login successful'));
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json(errorResponse('Login failed'));
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.user_id);
    if (!user) {
      return res.status(404).json(errorResponse('User not found'));
    }
    res.json(successResponse({ user }));
  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(500).json(errorResponse('Failed to get profile'));
  }
};

const updateProfile = async (req, res) => {
  try {
    const { first_name, last_name, bio, avatar } = req.body;
    const updates = {};
    if (first_name !== undefined) updates.first_name = first_name;
    if (last_name !== undefined) updates.last_name = last_name;
    if (bio !== undefined) updates.bio = bio;
    if (avatar !== undefined) updates.avatar = avatar;

    const user = await User.update(req.user.user_id, updates);
    if (!user) {
      return res.status(404).json(errorResponse('User not found'));
    }

    res.json(successResponse({ user }, 'Profile updated successfully'));
  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json(errorResponse('Failed to update profile'));
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    const userResult = await query('SELECT * FROM users WHERE verification_token = $1', [token]);
    const user = userResult.rows[0];

    if (!user) {
      return res.status(400).json(errorResponse('Invalid verification token'));
    }

    if (user.email_verified) {
      return res.json(successResponse(null, 'Email already verified'));
    }

    await User.update(user.user_id, { email_verified: true, verification_token: null });
    res.json(successResponse(null, 'Email verified successfully'));
  } catch (error) {
    logger.error('Email verification error:', error);
    res.status(500).json(errorResponse('Email verification failed'));
  }
};

const changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    const userResult = await query('SELECT * FROM users WHERE user_id = $1', [req.user.user_id]);
    const user = userResult.rows[0];

    if (!user) {
      return res.status(404).json(errorResponse('User not found'));
    }

    const isPasswordValid = await bcrypt.compare(current_password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(400).json(errorResponse('Current password is incorrect'));
    }

    const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS) || 10);
    const password_hash = await bcrypt.hash(new_password, salt);

    await User.update(user.user_id, { password_hash });
    res.json(successResponse(null, 'Password changed successfully'));
  } catch (error) {
    logger.error('Change password error:', error);
    res.status(500).json(errorResponse('Failed to change password'));
  }
};

const refreshToken = async (req, res) => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return res.status(400).json(errorResponse('Refresh token is required'));
    }

    const decoded = jwt.verify(
      refresh_token,
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
    );

    const user = await User.findById(decoded.user_id);
    if (!user) {
      return res.status(404).json(errorResponse('User not found'));
    }

    const token = jwt.sign(
      { user_id: user.user_id, username: user.username, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.json(successResponse({ token }, 'Token refreshed successfully'));
  } catch (error) {
    logger.error('Token refresh error:', error);
    res.status(401).json(errorResponse('Invalid refresh token'));
  }
};

module.exports = { register, login, getProfile, updateProfile, verifyEmail, changePassword, refreshToken };

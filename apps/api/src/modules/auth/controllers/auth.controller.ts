import type { RequestHandler } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { config } from '../../../config/config.js';
import { getPlatformConnection } from '../../../infrastructure/database/connection/platform-connection.js';
import { getUserModel } from '../../../models/platform/user.model.js';
import { AppError } from '../../../utils/errors/app-error.js';

// Register User
export const registerUser: RequestHandler = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    const User = getUserModel(getPlatformConnection());

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      throw new AppError('Email already registered', 409);
    }

    const passwordHash = await bcrypt.hash(
      String(password),
      config.BCRYPT_SALT_ROUNDS,
    );

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      authProviders: [{ provider: 'password' }],
    });

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        status: user.status,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// Login User
export const loginUser: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    const User = getUserModel(getPlatformConnection());

    const user = await User.findOne({
      email: normalizedEmail,
    }).select('+passwordHash');

    if (!user || !user.passwordHash) {
      throw new AppError('Invalid email or password', 401);
    }

    const isPasswordValid = await bcrypt.compare(
      String(password),
      user.passwordHash,
    );

    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    if (user.status === 'suspended' || user.status === 'deactivated') {
      throw new AppError('Your account is not active', 403);
    }

    const accessToken = jwt.sign(
      { userId: user._id.toString() },
      config.JWT_ACCESS_SECRET,
      {
        expiresIn: config.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'],
      },
    );

    user.lastLoginAt = new Date();
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        accessToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          status: user.status,
        },
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
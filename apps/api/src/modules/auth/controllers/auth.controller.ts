import type { RequestHandler } from 'express';
import bcrypt from 'bcryptjs';

import { config } from '../../../config/config.js';
import { getPlatformConnection } from '../../../infrastructure/database/connection/platform-connection.js';
import { getUserModel } from '../../../models/platform/user.model.js';
import { AppError } from '../../../utils/errors/app-error.js';

export const registerUser: RequestHandler = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const normalizedEmail = String(email).trim().toLowerCase();

    const User = getUserModel(getPlatformConnection());

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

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
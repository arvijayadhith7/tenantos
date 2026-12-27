import { SignJWT, jwtVerify } from 'jose';

import { config } from '../../../config/config.js';
import type { AuthTokenPayload } from '../types/auth.types.js';

const encoder = new TextEncoder();

const accessSecret = encoder.encode(config.JWT_ACCESS_SECRET);
const refreshSecret = encoder.encode(config.JWT_REFRESH_SECRET);

const JWT_ISSUER = 'tenantos-api';
const JWT_AUDIENCE = 'tenantos-client';

type ExpectedTokenType = 'access' | 'refresh';

/*
 * Checks whether the provided user ID is a valid MongoDB ObjectId.
 */
const isValidUserId = (userId: unknown): userId is string => {
  return typeof userId === 'string' && /^[a-f\d]{24}$/i.test(userId);
};

/*
 * Validates the email claim.
 */
const isValidEmail = (email: unknown): email is string => {
  return (
    typeof email === 'string' &&
    email.length > 0 &&
    email.length <= 254 &&
    email.trim() === email &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  );
};

/*
 * Validates user identity before generating tokens.
 */
const validateUserIdentity = (userId: string, email: string): void => {
  if (!isValidUserId(userId) || !isValidEmail(email)) {
    throw new Error('Invalid user identity.');
  }
};

/*
 * Validates the common JWT payload.
 */
const validateTokenPayload = (
  payload: Record<string, unknown>,
  expectedType: ExpectedTokenType,
): AuthTokenPayload => {
  if (
    !isValidUserId(payload.sub) ||
    !isValidEmail(payload.email) ||
    payload.type !== expectedType
  ) {
    throw new Error(`Invalid ${expectedType} token payload.`);
  }

  return {
    sub: payload.sub,
    email: payload.email,
    type: expectedType,
  };
};

// Generates an access token.
export const generateAccessToken = async (userId: string, email: string): Promise<string> => {
  validateUserIdentity(userId, email);

  return new SignJWT({
    email,
    type: 'access',
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(config.JWT_ACCESS_EXPIRES_IN)
    .sign(accessSecret);
};

// Verifies an access token and validates its payload.
export const verifyAccessToken = async (token: string): Promise<AuthTokenPayload> => {
  const { payload } = await jwtVerify(token, accessSecret, {
    algorithms: ['HS256'],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });

  return validateTokenPayload(payload, 'access');
};

// Generates a refresh token.
export const generateRefreshToken = async (userId: string, email: string): Promise<string> => {
  validateUserIdentity(userId, email);

  return new SignJWT({
    email,
    type: 'refresh',
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(config.JWT_REFRESH_EXPIRES_IN)
    .sign(refreshSecret);
};

// Verifies a refresh token and validates its payload.
export const verifyRefreshToken = async (token: string): Promise<AuthTokenPayload> => {
  const { payload } = await jwtVerify(token, refreshSecret, {
    algorithms: ['HS256'],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });

  return validateTokenPayload(payload, 'refresh');
};

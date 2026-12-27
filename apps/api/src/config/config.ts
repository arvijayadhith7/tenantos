import 'dotenv/config';

// Environment Variable Validation
const getRequiredEnv = (key: string): string => {
  const value = process.env[key];

  if (!value || !value.trim()) {
    throw new Error(`Missing environment variable: ${key}`);
  }

  return value;
};

// JWT Secret Validation
const getSecretEnv = (key: string): string => {
  const value = getRequiredEnv(key);

  if (value.length < 64) {
    throw new Error(`${key} must be at least 64 characters long`);
  }

  return value;
};

// JWT Expiry Validation
const getJwtExpiry = (key: string, fallback: string): string => {
  const value = process.env[key] ?? fallback;

  // Allowed formats: 15m, 1h, 7d, 30s
  if (!/^[1-9]\d*[smhd]$/.test(value)) {
    throw new Error(`Invalid ${key} environment variable`);
  }

  return value;
};

// Bcrypt Salt Rounds Validation
const getSaltRounds = (): number => {
  const rounds = Number(process.env.BCRYPT_SALT_ROUNDS ?? 12);

  if (!Number.isInteger(rounds) || rounds < 10 || rounds > 15) {
    throw new Error('Invalid BCRYPT_SALT_ROUNDS environment variable');
  }

  return rounds;
};

// Port Validation
const getPort = (): number => {
  const port = Number(process.env.PORT ?? 5000);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid PORT environment variable');
  }

  return port;
};

// Frontend URL Validation
const getFrontendUrl = (nodeEnv: string): string => {
  const value = getRequiredEnv('FRONTEND_URL');

  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new Error('Invalid FRONTEND_URL environment variable');
  }

  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error('Invalid FRONTEND_URL environment variable');
  }

  if (nodeEnv === 'production' && url.protocol !== 'https:') {
    throw new Error('FRONTEND_URL must use HTTPS in production');
  }

  return url.origin;
};

// Application Configuration
const nodeEnv = process.env.NODE_ENV ?? 'development';
const accessSecret = getSecretEnv('JWT_ACCESS_SECRET');
const refreshSecret = getSecretEnv('JWT_REFRESH_SECRET');

// JWT secrets must be different
if (accessSecret === refreshSecret) {
  throw new Error('JWT access and refresh secrets must be different');
}

// Prevent placeholder secrets in production
if (
  nodeEnv === 'production' &&
  /(your_|replace|change[_-]?me|example|placeholder)/i.test(`${accessSecret} ${refreshSecret}`)
) {
  throw new Error('Default JWT secrets are not allowed in production');
}

// Environment Validation
if (!['development', 'production', 'test'].includes(nodeEnv)) {
  throw new Error('Invalid NODE_ENV environment variable');
}

const frontendUrl = getFrontendUrl(nodeEnv);

export const config = {
  NODE_ENV: nodeEnv,
  FRONTEND_URL: frontendUrl,
  PORT: getPort(),

  MONGO_URI: getRequiredEnv('MONGO_URI'),
  PLATFORM_DB_NAME: getRequiredEnv('PLATFORM_DB_NAME'),
  TENANT_DB_NAME: getRequiredEnv('TENANT_DB_NAME'),

  // JWT Configuration
  JWT_ACCESS_SECRET: accessSecret,
  JWT_REFRESH_SECRET: refreshSecret,
  JWT_ACCESS_EXPIRES_IN: getJwtExpiry('JWT_ACCESS_EXPIRES_IN', '15m'),
  JWT_REFRESH_EXPIRES_IN: getJwtExpiry('JWT_REFRESH_EXPIRES_IN', '7d'),

  // Password Hashing
  BCRYPT_SALT_ROUNDS: getSaltRounds(),

  // Email Configuration
  RESEND_API_KEY: getRequiredEnv('RESEND_API_KEY'),
  EMAIL_FROM: getRequiredEnv('EMAIL_FROM'),
} as const;

import 'dotenv/config';
export function getConfig(env = process.env) {
  const production = env.NODE_ENV === 'production';
  if (!env.MONGODB_URI) throw new Error('MONGODB_URI is required.');
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must have at least 32 characters.');
  const port = Number(env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT.');
  return { production, port, mongoUri: env.MONGODB_URI, jwtSecret: env.JWT_SECRET,
    origin: env.APP_ORIGIN || (production ? '' : 'http://localhost:5173') };
}

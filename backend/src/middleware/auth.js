import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { fail } from '../utils/http.js';
export const cookieName = 'rep_session';
export function cookieOptions(config) {
  return { httpOnly: true, secure: config.production, sameSite: 'lax', path: '/' };
}
export function issueSession(res, user, config, tokenMode = false) {
  const token = jwt.sign({ sub: String(user._id) }, config.jwtSecret, { algorithm: 'HS256', expiresIn: '8h' });
  if (!tokenMode) res.cookie(cookieName, token, { ...cookieOptions(config), maxAge: 8 * 3600 * 1000 });
  return tokenMode ? { token, tokenType: 'Bearer', expiresIn: 28800 } : {};
}
export const authenticate = (config) => async (req, res, next) => {
  const header = req.get('authorization');
  const token = header ? /^Bearer (\S+)$/i.exec(header)?.[1] : req.cookies[cookieName];
  if (!token) fail(401, 'Please sign in.');
  let payload;
  try { payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] }); }
  catch { fail(401, 'Session is invalid or expired.'); }
  const user = await User.findById(payload.sub);
  if (!user) fail(401, 'Account no longer exists.');
  req.user = user;
  next();
};
export function adminOnly(req,res,next) {
  if (req.user.role !== 'admin') fail(403, 'Administrator access required.');
  next();
}

import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function requireAuth(req, res, next) {
  try {
    const bearer = req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null;
    const token = req.cookies?.northstar_token || bearer;
    if (!token) return res.status(401).json({ error: 'Authentication required' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ error: 'Account not found' });
    if (user.status === 'SUSPENDED') return res.status(403).json({ error: 'Account suspended' });
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}

export function requireAdmin(req, res, next) {
  const authorized = req.user?.adminActive && req.user?.adminRole;
  const legacyAuthorized = req.user?.role === 'ADMIN' && !req.user?.adminRole;
  if (!authorized && !legacyAuthorized) return res.status(403).json({ error: 'Administrator access required' });
  next();
}

export function requireAdministrator(req, res, next) {
  if (!req.user?.adminActive || !req.user?.adminRole) return res.status(403).json({ error: 'Administrator access required' });
  next();
}

export function requirePermission(...permissions) {
  return (req, res, next) => {
    if (!req.user?.adminActive || !req.user?.adminRole) return res.status(403).json({ error: 'Administrator access required' });
    if (req.user.adminRole === 'SUPER_ADMIN') return next();
    if (!permissions.some(permission => req.user.adminPermissions?.includes(permission))) return res.status(403).json({ error: 'Permission denied' });
    next();
  };
}

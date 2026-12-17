import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User.js';
import Wallet from '../models/Wallet.js';
import { requireAuth } from '../middleware/auth.js';
import { sendMail } from '../services/email.js';

const router = Router();
const registerSchema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().email(), password: z.string().min(8).max(72), country: z.string().trim().optional().default(''), experience: z.string().optional().default(''), social: z.string().optional().default(''), program: z.enum(['Affiliate','UGC creator','Both']), referredBy: z.string().optional() });

function tokenFor(user) { return jwt.sign({ sub: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }); }
function setSession(res, token) { res.cookie('northstar_token', token, { httpOnly: true, sameSite: 'lax', secure: process.env.COOKIE_SECURE === 'true', maxAge: 7 * 24 * 60 * 60 * 1000 }); }
function publicUser(user) { return { id: user._id, name: user.name, email: user.email, role: user.role, adminRole: user.adminRole || null, adminPermissions: user.adminActive ? (user.adminPermissions || []) : [], isAdministrator: Boolean(user.adminActive && user.adminRole), status: user.status, country: user.country, experience: user.experience, social: user.social, programs: user.programs, referralCode: user.referralCode, creatorProfile: user.creatorProfile }; }

router.post('/register', async (req,res,next) => {
  try {
    const data = registerSchema.parse(req.body);
    const email = data.email.trim().toLowerCase();
    if (await User.findOne({ email })) return res.status(409).json({ error: 'An account already exists with this email' });
    let referrer = null;
    if (data.referredBy) referrer = await User.findOne({ referralCode: data.referredBy.trim().toUpperCase() });
    const programs = data.program === 'Affiliate' ? ['AFFILIATE'] : data.program === 'UGC creator' ? ['UGC'] : ['AFFILIATE','UGC'];
    let referralCode;
    do { referralCode = crypto.randomBytes(5).toString('hex').toUpperCase(); } while (await User.exists({ referralCode }));
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const user = await User.create({ name: data.name, email, passwordHash: await bcrypt.hash(data.password, 12), country: data.country, experience: data.experience, social: data.social, programs, referredBy: referrer?._id || null, referralCode, verificationTokenHash: crypto.createHash('sha256').update(verificationToken).digest('hex'), verificationExpires: new Date(Date.now() + 24*60*60*1000) });
    await Wallet.create({ user: user._id });
    await sendMail({ to: email, subject: 'Verify your Northstar account', text: `Your verification token: ${verificationToken}`, html: `<p>Verification token: <b>${verificationToken}</b></p>` });
    res.status(201).json({ user: publicUser(user), message: 'Account created. Verify your email before signing in.' });
  } catch (error) { next(error); }
});

router.post('/verify-email', async (req,res,next) => {
  try {
    const token = crypto.createHash('sha256').update(String(req.body.token || '')).digest('hex');
    const user = await User.findOne({ verificationTokenHash: token, verificationExpires: { $gt: new Date() } }).select('+verificationTokenHash +verificationExpires');
    if (!user) return res.status(400).json({ error: 'Invalid or expired verification token' });
    user.status = 'ACTIVE'; user.verificationTokenHash = undefined; user.verificationExpires = undefined; await user.save();
    res.json({ message: 'Email verified', user: publicUser(user) });
  } catch (error) { next(error); }
});

router.post('/login', async (req,res,next) => {
  try {
    const schema = z.object({ email: z.string().email(), password: z.string().min(1) }); const data = schema.parse(req.body);
    const user = await User.findOne({ email: data.email.toLowerCase() }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) return res.status(401).json({ error: 'Invalid email or password' });
    if (user.status === 'SUSPENDED') return res.status(403).json({ error: 'Account suspended' });
    user.lastLoginAt = new Date(); await user.save();
    const token = tokenFor(user); setSession(res, token);
    res.json({ token, user: publicUser(user) });
  } catch (error) { next(error); }
});

router.post('/logout', (req,res) => { res.clearCookie('northstar_token'); res.json({ message: 'Signed out' }); });
router.get('/me', requireAuth, (req,res) => res.json({ user: publicUser(req.user) }));
router.get('/admin-status', requireAuth, (req,res) => res.json({ isAdministrator: Boolean(req.user.adminActive && req.user.adminRole), adminRole: req.user.adminRole || null, adminPermissions: req.user.adminActive ? (req.user.adminPermissions || []) : [] }));
router.post('/forgot-password', async (req,res,next) => {
  try {
    const { email } = z.object({ email: z.string().email() }).parse(req.body);
    const user = await User.findOne({ email: email.toLowerCase() }).select('+resetTokenHash +resetExpires');
    if (user) { const token = crypto.randomBytes(32).toString('hex'); user.resetTokenHash = crypto.createHash('sha256').update(token).digest('hex'); user.resetExpires = new Date(Date.now()+60*60*1000); await user.save(); await sendMail({ to: user.email, subject: 'Reset your Northstar password', text: `Reset token: ${token}` }); }
    res.json({ message: 'If the account exists, password reset instructions have been sent' });
  } catch (error) { next(error); }
});
router.post('/reset-password', async (req,res,next) => {
  try {
    const { token, password } = z.object({ token: z.string().min(20), password: z.string().min(8).max(72) }).parse(req.body);
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({ resetTokenHash: hash, resetExpires: { $gt: new Date() } }).select('+passwordHash +resetTokenHash +resetExpires');
    if (!user) return res.status(400).json({ error: 'Invalid or expired reset token' });
    user.passwordHash = await bcrypt.hash(password,12); user.resetTokenHash = undefined; user.resetExpires = undefined; await user.save();
    res.json({ message: 'Password reset successfully' });
  } catch (error) { next(error); }
});

export default router;

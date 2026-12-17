import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['USER', 'ADMIN'], default: 'USER' },
  status: { type: String, enum: ['ACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION'], default: 'PENDING_VERIFICATION' },
  country: { type: String, default: '' },
  experience: { type: String, default: '' },
  social: { type: String, default: '' },
  programs: [{ type: String, enum: ['AFFILIATE', 'UGC'] }],
  referralCode: { type: String, required: true, unique: true, index: true },
  referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  verificationTokenHash: { type: String, select: false },
  verificationExpires: { type: Date, select: false },
  resetTokenHash: { type: String, select: false },
  resetExpires: { type: Date, select: false },
  creatorProfile: {
    bio: { type: String, default: '' },
    portfolioUrl: { type: String, default: '' },
    platforms: [String],
    profileImageUrl: { type: String, default: '' }
  },
  lastLoginAt: Date,
  adminRole: { type: String, enum: ['SUPER_ADMIN', 'FINANCE_ADMIN', 'AFFILIATE_MANAGER', 'UGC_MANAGER', 'SUPPORT_ADMIN'], default: null },
  adminPermissions: [{ type: String }],
  adminActive: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('User', userSchema);

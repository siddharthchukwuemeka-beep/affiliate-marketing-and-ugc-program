import mongoose from 'mongoose';

const commissionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  campaign: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', required: true },
  referredUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  amount: { type: String, required: true },
  status: { type: String, enum: ['PENDING','APPROVED','REJECTED','PAID','REVERSED'], default: 'PENDING', index: true },
  sourceType: { type: String, enum: ['REFERRAL','CONVERSION','REWARD'], required: true },
  sourceReference: { type: String, required: true, unique: true },
  approvedAt: Date,
  paidAt: Date,
}, { timestamps: true });

export default mongoose.model('Commission', commissionSchema);

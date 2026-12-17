import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  brandName: { type: String, required: true },
  type: { type: String, enum: ['AFFILIATE','UGC'], required: true, index: true },
  description: { type: String, required: true },
  status: { type: String, enum: ['DRAFT','PUBLISHED','PAUSED','COMPLETED'], default: 'DRAFT' },
  requirements: [String],
  compensation: { type: String, default: '0.00' },
  commissionRate: { type: String, default: '0.00' },
  commissionBasis: { type: String, enum: ['PERCENTAGE','FIXED'], default: 'PERCENTAGE' },
  eligibility: [String],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

export default mongoose.model('Campaign', campaignSchema);

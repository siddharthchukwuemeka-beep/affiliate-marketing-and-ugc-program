import mongoose from 'mongoose';

const depositSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  amount: { type: String, required: true },
  method: { type: String, required: true },
  paymentReference: { type: String, required: true, trim: true },
  proofUrl: { type: String, default: '' },
  instructions: { type: String, default: '' },
  status: { type: String, enum: ['PENDING','PROCESSING','APPROVED','DECLINED'], default: 'PENDING', index: true },
  adminNote: { type: String, default: '' },
  processedAt: Date,
}, { timestamps: true });

export default mongoose.model('Deposit', depositSchema);

import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['AFFILIATE_COMMISSION','UGC_PAYMENT','REFERRAL_REWARD','DEPOSIT','WITHDRAWAL','TRANSFER_IN','TRANSFER_OUT','ADJUSTMENT'], required: true },
  status: { type: String, enum: ['PENDING','COMPLETED','FAILED','REVERSED','CANCELLED'], default: 'PENDING', index: true },
  amount: { type: String, required: true },
  currency: { type: String, default: 'USD' },
  reference: { type: String, required: true, unique: true },
  idempotencyKey: { type: String, unique: true, sparse: true },
  providerReference: String,
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });

export default mongoose.model('Transaction', transactionSchema);

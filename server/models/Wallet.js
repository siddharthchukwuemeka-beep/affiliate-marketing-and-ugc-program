import mongoose from 'mongoose';

const walletSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
  available: { type: String, default: '0.00' },
  pending: { type: String, default: '0.00' },
  currency: { type: String, default: 'USD' },
  version: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('Wallet', walletSchema);

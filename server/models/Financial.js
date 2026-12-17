import mongoose from 'mongoose';

const withdrawalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  amount: { type: String, required: true },
  method: { type: String, required: true },
  paymentDetails: { type: mongoose.Schema.Types.Mixed, required: true },
  status: { type: String, enum: ['PENDING','APPROVED','REJECTED','PAID','CANCELLED'], default: 'PENDING', index: true },
  transaction: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' },
  adminNote: { type: String, default: '' },
  processedAt: Date,
}, { timestamps: true });

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, default: 'GENERAL' },
  readAt: Date,
}, { timestamps: true });

const ticketSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  subject: { type: String, required: true },
  category: { type: String, enum: ['ACCOUNT','AFFILIATE','UGC','PAYMENT','TECHNICAL','OTHER'], default: 'OTHER' },
  message: { type: String, required: true },
  status: { type: String, enum: ['OPEN','IN_PROGRESS','RESOLVED','CLOSED'], default: 'OPEN' },
  replies: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, message: String, createdAt: { type: Date, default: Date.now } }],
}, { timestamps: true });

export const Withdrawal = mongoose.model('Withdrawal', withdrawalSchema);
export const Notification = mongoose.model('Notification', notificationSchema);
export const Ticket = mongoose.model('Ticket', ticketSchema);

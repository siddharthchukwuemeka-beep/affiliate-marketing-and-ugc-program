import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  campaign: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', required: true, index: true },
  status: { type: String, enum: ['PENDING','APPROVED','REJECTED','ASSIGNED','CANCELLED'], default: 'PENDING' },
  message: { type: String, default: '' },
}, { timestamps: true });
applicationSchema.index({ user: 1, campaign: 1 }, { unique: true });

const submissionSchema = new mongoose.Schema({
  application: { type: mongoose.Schema.Types.ObjectId, ref: 'CreatorApplication', required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  campaign: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', required: true },
  contentUrl: { type: String, required: true },
  fileUrl: String,
  note: { type: String, default: '' },
  status: { type: String, enum: ['SUBMITTED','REVISION_REQUESTED','APPROVED','REJECTED'], default: 'SUBMITTED' },
  revisionNote: { type: String, default: '' },
}, { timestamps: true });

export const CreatorApplication = mongoose.model('CreatorApplication', applicationSchema);
export const Submission = mongoose.model('Submission', submissionSchema);

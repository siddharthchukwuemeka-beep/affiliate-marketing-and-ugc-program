import { Router } from 'express';
import mongoose from 'mongoose';
import Decimal from 'decimal.js';
import { z } from 'zod';
import crypto from 'crypto';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import Wallet from '../models/Wallet.js';
import Transaction from '../models/Transaction.js';
import Commission from '../models/Commission.js';
import { Withdrawal } from '../models/Financial.js';
import AuditLog from '../models/AuditLog.js';
import Deposit from '../models/Deposit.js';

const router=Router();
router.use(requireAuth);

router.get('/transactions', async(req,res,next)=>{try{res.json({transactions:await Transaction.find({user:req.user._id}).sort({createdAt:-1})})}catch(e){next(e)}});
router.get('/withdrawals', async(req,res,next)=>{try{res.json({withdrawals:await Withdrawal.find({user:req.user._id}).sort({createdAt:-1})})}catch(e){next(e)}});
router.post('/withdrawals', async(req,res,next)=>{
  const session=await mongoose.startSession();
  try{
    const data=z.object({amount:z.string().regex(/^\d+(\.\d{1,2})?$/),method:z.string().min(2),paymentDetails:z.record(z.string()).or(z.record(z.any()))}).parse(req.body);
    await session.withTransaction(async()=>{
      const wallet=await Wallet.findOne({user:req.user._id}).session(session);
      if(!wallet)return;
      const amount=new Decimal(data.amount); if(amount.lte(0))throw Object.assign(new Error('Amount must be positive'),{statusCode:400});
      if(new Decimal(wallet.available).lt(amount))throw Object.assign(new Error('Insufficient available balance'),{statusCode:400});
      wallet.available=new Decimal(wallet.available).minus(amount).toFixed(2);wallet.pending=new Decimal(wallet.pending).plus(amount).toFixed(2);await wallet.save({session});
      const reference=`WDL-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
      const withdrawal=await Withdrawal.create([{user:req.user._id,amount:amount.toFixed(2),method:data.method,paymentDetails:data.paymentDetails,status:'PENDING'}],{session});
      await Transaction.create([{user:req.user._id,type:'WITHDRAWAL',status:'PENDING',amount:amount.toFixed(2),reference,idempotencyKey:`withdrawal-${withdrawal[0]._id}`,metadata:{withdrawalId:withdrawal[0]._id}}],{session});
      res.status(201).json({withdrawal:withdrawal[0],reference});
    });
  }catch(e){next(e)}finally{await session.endSession()}
});

router.get('/deposits', async(req,res,next)=>{try{res.json({deposits:await Deposit.find({user:req.user._id}).sort({createdAt:-1})})}catch(e){next(e)}});
router.post('/deposits', async(req,res,next)=>{try{const data=z.object({amount:z.string().regex(/^\d+(\.\d{1,2})?$/),method:z.string().min(2),paymentReference:z.string().trim().min(3),proofUrl:z.string().url().optional().default(''),instructions:z.string().optional().default('')}).parse(req.body);const amount=new Decimal(data.amount);if(amount.lte(0))throw Object.assign(new Error('Amount must be positive'),{statusCode:400});const deposit=await Deposit.create({user:req.user._id,amount:amount.toFixed(2),method:data.method,paymentReference:data.paymentReference,proofUrl:data.proofUrl,instructions:data.instructions,status:'PENDING'});res.status(201).json({deposit})}catch(e){next(e)}});
router.post('/admin/commissions/:id/approve', requireAuth, requireAdmin, async(req,res,next)=>{
  const session=await mongoose.startSession();
  try{await session.withTransaction(async()=>{const commission=await Commission.findById(req.params.id).session(session);if(!commission||commission.status!=='PENDING')throw Object.assign(new Error('Commission unavailable'),{statusCode:404});const wallet=await Wallet.findOne({user:commission.user}).session(session);wallet.available=new Decimal(wallet.available).plus(commission.amount).toFixed(2);await wallet.save({session});commission.status='APPROVED';commission.approvedAt=new Date();await commission.save({session});const reference=`COM-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;await Transaction.create([{user:commission.user,type:'AFFILIATE_COMMISSION',status:'COMPLETED',amount:commission.amount,reference,metadata:{commissionId:commission._id,campaignId:commission.campaign}}],{session});await AuditLog.create([{actor:req.user._id,action:'APPROVE_COMMISSION',entityType:'Commission',entityId:commission._id,ipAddress:req.ip}],{session});res.json({commission})})}catch(e){next(e)}finally{await session.endSession()}
});
router.post('/admin/withdrawals/:id/process', requireAuth, requireAdmin, async(req,res,next)=>{
  const session=await mongoose.startSession();
  try{const data=z.object({action:z.enum(['APPROVE','REJECT','PAID']),note:z.string().optional()}).parse(req.body);await session.withTransaction(async()=>{const withdrawal=await Withdrawal.findById(req.params.id).session(session);if(!withdrawal||!['PENDING','APPROVED'].includes(withdrawal.status))throw Object.assign(new Error('Withdrawal unavailable'),{statusCode:404});const wallet=await Wallet.findOne({user:withdrawal.user}).session(session);if(data.action==='REJECT'){wallet.pending=new Decimal(wallet.pending).minus(withdrawal.amount).toFixed(2);wallet.available=new Decimal(wallet.available).plus(withdrawal.amount).toFixed(2);withdrawal.status='REJECTED'}else if(data.action==='PAID'){wallet.pending=new Decimal(wallet.pending).minus(withdrawal.amount).toFixed(2);withdrawal.status='PAID';await Transaction.updateOne({idempotencyKey:`withdrawal-${withdrawal._id}`},{status:'COMPLETED',metadata:{withdrawalId:withdrawal._id,processedBy:req.user._id}}).session(session)}else{withdrawal.status='APPROVED'}withdrawal.adminNote=data.note||'';withdrawal.processedAt=new Date();await wallet.save({session});await withdrawal.save({session});await AuditLog.create([{actor:req.user._id,action:`${data.action}_WITHDRAWAL`,entityType:'Withdrawal',entityId:withdrawal._id,ipAddress:req.ip}],{session});res.json({withdrawal})})}catch(e){next(e)}finally{await session.endSession()}
});

export default router;

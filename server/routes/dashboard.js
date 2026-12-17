import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import Wallet from '../models/Wallet.js';
import Transaction from '../models/Transaction.js';
import Commission from '../models/Commission.js';
import User from '../models/User.js';
import { CreatorApplication, Submission } from '../models/Creator.js';
import { Notification, Withdrawal } from '../models/Financial.js';
import Deposit from '../models/Deposit.js';

const router = Router(); router.use(requireAuth);

router.get('/overview', async (req,res,next) => {
  try {
    const [wallet, transactions, commissions, applications, submissions, notifications, referredUsers, withdrawals, deposits] = await Promise.all([
      Wallet.findOne({ user:req.user._id }), Transaction.find({ user:req.user._id }).sort({createdAt:-1}),
      Commission.find({ user:req.user._id }), CreatorApplication.find({ user:req.user._id }), Submission.find({ user:req.user._id }),
      Notification.find({ user:req.user._id }).sort({createdAt:-1}).limit(10), User.countDocuments({ referredBy:req.user._id }),
      Withdrawal.find({ user:req.user._id }), Deposit.find({ user:req.user._id })
    ]);
    const sumStatuses=status=>commissions.filter(c=>c.status===status).reduce((t,c)=>t+Number(c.amount||0),0);
    const sumType=type=>transactions.filter(t=>t.type===type&&t.status==='COMPLETED').reduce((t,x)=>t+Number(x.amount||0),0);
    const monthStart=new Date();monthStart.setDate(1);monthStart.setHours(0,0,0,0);
    const monthTransactions=transactions.filter(t=>new Date(t.createdAt)>=monthStart&&['AFFILIATE_COMMISSION','UGC_PAYMENT','REFERRAL_REWARD'].includes(t.type)&&t.status==='COMPLETED');
    const chart=Array.from({length:12},(_,month)=>({month:month+1,value:Number(transactions.filter(t=>new Date(t.createdAt).getFullYear()===monthStart.getFullYear()&&new Date(t.createdAt).getMonth()===month&&['AFFILIATE_COMMISSION','UGC_PAYMENT','REFERRAL_REWARD'].includes(t.type)&&t.status==='COMPLETED').reduce((sum,t)=>sum+Number(t.amount||0),0).toFixed(2))}));
    res.json({wallet:wallet||{available:'0.00',pending:'0.00',currency:'USD'},transactions:transactions.slice(0,8),affiliate:{pending:sumStatuses('PENDING').toFixed(2),approved:sumStatuses('APPROVED').toFixed(2),paid:sumStatuses('PAID').toFixed(2),referrals:referredUsers,commissions},creator:{applications:applications.length,submitted:submissions.length,approved:submissions.filter(s=>s.status==='APPROVED').length,earnings:'0.00'},financial:{lifetimeEarned:(sumType('AFFILIATE_COMMISSION')+sumType('UGC_PAYMENT')+sumType('REFERRAL_REWARD')).toFixed(2),monthlyEarned:monthTransactions.reduce((sum,t)=>sum+Number(t.amount||0),0).toFixed(2),deposits:deposits.filter(d=>d.status==='APPROVED').reduce((sum,d)=>sum+Number(d.amount||0),0).toFixed(2),withdrawals:withdrawals.filter(w=>w.status==='PAID').reduce((sum,w)=>sum+Number(w.amount||0),0).toFixed(2),chart},notifications});
  }catch(error){next(error)}
});

router.patch('/profile', async (req,res,next) => {
  try {
    const allowed=['name','country','experience','social','creatorProfile'];
    for (const key of allowed) if (req.body[key] !== undefined) req.user[key]=req.body[key];
    await req.user.save(); res.json({ user:req.user });
  } catch(error){next(error)}
});
router.patch('/programs', async (req,res,next) => {
  try {
    const programs=[...new Set(req.body.programs || [])].filter(p=>['AFFILIATE','UGC'].includes(p));
    if (!programs.length) return res.status(400).json({error:'Select at least one program'});
    req.user.programs=programs; await req.user.save(); res.json({ programs });
  } catch(error){next(error)}
});
router.get('/notifications', async(req,res,next)=>{try{res.json({notifications:await Notification.find({user:req.user._id}).sort({createdAt:-1})})}catch(e){next(e)}});
router.patch('/notifications/:id/read', async(req,res,next)=>{try{await Notification.updateOne({_id:req.params.id,user:req.user._id},{readAt:new Date()});res.json({message:'Notification marked as read'})}catch(e){next(e)}});

export default router;

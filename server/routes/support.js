import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { Ticket } from '../models/Financial.js';

const router=Router(); router.use(requireAuth);
router.post('/tickets',async(req,res,next)=>{try{const data=z.object({subject:z.string().min(3),category:z.enum(['ACCOUNT','AFFILIATE','UGC','PAYMENT','TECHNICAL','OTHER']),message:z.string().min(10)}).parse(req.body);const ticket=await Ticket.create({user:req.user._id,...data,replies:[{user:req.user._id,message:data.message}]});res.status(201).json({ticket})}catch(e){next(e)}});
router.get('/tickets',async(req,res,next)=>{try{const filter=req.user.role==='ADMIN'?{}:{user:req.user._id};res.json({tickets:await Ticket.find(filter).populate('user','name email').sort({createdAt:-1})})}catch(e){next(e)}});
router.post('/tickets/:id/replies',async(req,res,next)=>{try{const {message}=z.object({message:z.string().min(1)}).parse(req.body);const filter=req.user.role==='ADMIN'?{_id:req.params.id}:{_id:req.params.id,user:req.user._id};const ticket=await Ticket.findOne(filter);if(!ticket)return res.status(404).json({error:'Ticket not found'});ticket.replies.push({user:req.user._id,message});if(req.user.role==='ADMIN')ticket.status='IN_PROGRESS';await ticket.save();res.json({ticket})}catch(e){next(e)}});
router.patch('/tickets/:id/status',requireAdmin,async(req,res,next)=>{try{const {status}=z.object({status:z.enum(['OPEN','IN_PROGRESS','RESOLVED','CLOSED'])}).parse(req.body);const ticket=await Ticket.findByIdAndUpdate(req.params.id,{status},{new:true,runValidators:true});if(!ticket)return res.status(404).json({error:'Ticket not found'});res.json({ticket})}catch(e){next(e)}});
export default router;

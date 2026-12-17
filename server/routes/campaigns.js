import { Router } from 'express';
import { z } from 'zod';
import Campaign from '../models/Campaign.js';
import Commission from '../models/Commission.js';
import { CreatorApplication, Submission } from '../models/Creator.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router=Router();
router.get('/', requireAuth, async(req,res,next)=>{try{const type=req.query.type;const filter={status:'PUBLISHED'};if(type&&['AFFILIATE','UGC'].includes(type))filter.type=type;res.json({campaigns:await Campaign.find(filter).sort({createdAt:-1})})}catch(e){next(e)}});
router.get('/:id', requireAuth, async(req,res,next)=>{try{const campaign=await Campaign.findById(req.params.id);if(!campaign)return res.status(404).json({error:'Campaign not found'});res.json({campaign})}catch(e){next(e)}});
router.post('/:id/apply', requireAuth, async(req,res,next)=>{try{const campaign=await Campaign.findById(req.params.id);if(!campaign||campaign.type!=='UGC'||campaign.status!=='PUBLISHED')return res.status(404).json({error:'Campaign unavailable'});const application=await CreatorApplication.findOneAndUpdate({user:req.user._id,campaign:campaign._id},{$setOnInsert:{message:String(req.body.message||''),status:'PENDING'}},{upsert:true,new:true,runValidators:true});res.status(201).json({application})}catch(e){if(e.code===11000)return res.status(409).json({error:'Application already exists'});next(e)}});
router.post('/:id/join', requireAuth, async(req,res,next)=>{try{const campaign=await Campaign.findById(req.params.id);if(!campaign||campaign.type!=='AFFILIATE'||campaign.status!=='PUBLISHED')return res.status(404).json({error:'Campaign unavailable'});res.json({trackingLink:`${process.env.CLIENT_URL||'http://localhost:5173'}/join?ref=${req.user.referralCode}&campaign=${campaign._id}`})}catch(e){next(e)}});
router.post('/:id/submissions', requireAuth, async(req,res,next)=>{try{const data=z.object({applicationId:z.string(),contentUrl:z.string().url(),fileUrl:z.string().url().optional(),note:z.string().optional()}).parse(req.body);const application=await CreatorApplication.findOne({_id:data.applicationId,user:req.user._id,campaign:req.params.id,status:{$in:['APPROVED','ASSIGNED']}});if(!application)return res.status(403).json({error:'Campaign is not assigned to this user'});const submission=await Submission.create({application:application._id,user:req.user._id,campaign:req.params.id,contentUrl:data.contentUrl,fileUrl:data.fileUrl,note:data.note||''});res.status(201).json({submission})}catch(e){next(e)}});
router.get('/mine/submissions', requireAuth, async(req,res,next)=>{try{res.json({submissions:await Submission.find({user:req.user._id}).populate('campaign').sort({createdAt:-1})})}catch(e){next(e)}});

router.post('/admin/campaigns', requireAuth, requireAdmin, async(req,res,next)=>{try{const data=z.object({title:z.string().min(2),brandName:z.string().min(1),type:z.enum(['AFFILIATE','UGC']),description:z.string().min(10),status:z.enum(['DRAFT','PUBLISHED','PAUSED','COMPLETED']).default('DRAFT'),requirements:z.array(z.string()).default([]),compensation:z.string().optional(),commissionRate:z.string().optional(),commissionBasis:z.enum(['PERCENTAGE','FIXED']).optional(),eligibility:z.array(z.string()).default([])}).parse(req.body);const campaign=await Campaign.create({...data,createdBy:req.user._id});res.status(201).json({campaign})}catch(e){next(e)}});
router.patch('/admin/campaigns/:id', requireAuth, requireAdmin, async(req,res,next)=>{try{const campaign=await Campaign.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true});if(!campaign)return res.status(404).json({error:'Campaign not found'});res.json({campaign})}catch(e){next(e)}});

export default router;

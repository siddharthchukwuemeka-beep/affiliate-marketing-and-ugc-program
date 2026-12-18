import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';
import campaignRoutes from './routes/campaigns.js';
import financialRoutes from './routes/financial.js';
import supportRoutes from './routes/support.js';
import adminRoutes from './routes/admin.js';

const app = express();
const port = Number(process.env.PORT || 5001);
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/northstar';
let mongoPromise;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return;
  if (!mongoPromise) mongoPromise = mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 20000 });
  await mongoPromise;
}

app.set('trust proxy', 1);
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https://images.pexels.com', 'https://images.unsplash.com'],
      mediaSrc: ["'self'", 'https://videos.pexels.com'],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      connectSrc: ["'self'"],
      fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com']
    }
  }
}));
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use(async (_req, _res, next) => {
  try { await connectDatabase(); next(); } catch (error) { next(error); }
});

app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/financial', financialRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/admin', adminRoutes);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDirectory = path.resolve(__dirname,'..','dist');
if(process.env.NODE_ENV==='production'||fs.existsSync(distDirectory)){
  app.use('/assets', express.static(path.join(distDirectory,'assets'), { immutable: true, maxAge: '1y' }));
  app.use(express.static(distDirectory,{index:false,maxAge:0,setHeaders:(res,filePath)=>{if(filePath.endsWith('index.html'))res.setHeader('Cache-Control','no-cache, no-store, must-revalidate')}}));
  app.get(/^\/((?!api\/).)*$/,(_req,res)=>{
    const indexFile=path.join(distDirectory,'index.html');
    if(fs.existsSync(indexFile))return res.sendFile(indexFile);
    res.status(404).json({error:'Frontend build not found'});
  });
}

app.use((req, res) => res.status(404).json({ error: 'API route not found' }));
app.use((error, _req, res, _next) => {
  if (error?.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', details: error.issues });
  if (error?.code === 11000) return res.status(409).json({ error: 'Duplicate record' });
  console.error(error);
  res.status(error.statusCode || 500).json({ error: error.statusCode ? error.message : 'Internal server error' });
});

async function start() {
  await connectDatabase();
  app.listen(port, () => console.log(`Northstar API listening on http://localhost:${port}`));
}

if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  start().catch(error => { console.error('Failed to start Northstar API:', error); process.exit(1); });
}

export default app;

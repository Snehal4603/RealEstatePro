import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ZodError } from 'zod';
import { authRoutes } from './routes/auth.js';
import { propertyRoutes,adminProperties } from './routes/properties.js';
import { accountRoutes,adminAccounts } from './routes/account.js';
import { authenticate,adminOnly } from './middleware/auth.js';
import { HttpError } from './utils/http.js';
import mongoose from 'mongoose';
const dist=fileURLToPath(new URL('../../frontend/dist/',import.meta.url));
export function createApp(config) {
 const app=express();
 app.disable('x-powered-by');
 if(config.production)app.set('trust proxy',1);
 app.use(helmet({contentSecurityPolicy:{directives:{imgSrc:["'self'","https:","data:"],connectSrc:["'self'"],upgradeInsecureRequests:config.production?[]:null}}}));
 app.use(express.json({limit:'100kb'}),cookieParser());
 app.use('/api', (req,res,next)=>{
   res.set('Cache-Control','no-store');
   if(!['GET','HEAD','OPTIONS'].includes(req.method)){
     const origin=req.get('origin');
     const expected=config.origin || (req.protocol+'://'+req.get('host'));
     if(origin && origin!==expected) return next(new HttpError(403,'Origin not allowed.'));
     if(req.get('sec-fetch-site')==='cross-site')return next(new HttpError(403,'Cross-site request blocked.'));
   }
   next();
 });
 app.use('/api',rateLimit({windowMs:15*60*1000,limit:300,standardHeaders:'draft-7',legacyHeaders:false,message:{message:'Too many requests. Try again later.'}}));
 app.get('/api/health',(req,res)=>{const connected=mongoose.connection.readyState===1;res.status(connected?200:503).json({status:connected?'ok':'unavailable',database:connected?'connected':'disconnected'});});
 app.use(['/api/auth/login','/api/auth/register'],rateLimit({windowMs:15*60*1000,limit:20,standardHeaders:'draft-7',legacyHeaders:false,message:{message:'Too many authentication attempts.'}}));
 app.use('/api/auth',authRoutes(config));
 app.use('/api/properties',propertyRoutes);
 app.use('/api/account',authenticate(config),accountRoutes);
 app.use('/api/admin',authenticate(config),adminOnly);
 app.use('/api/admin/properties',adminProperties);
 app.use('/api/admin',adminAccounts);
 app.use('/api',(req,res)=>res.status(404).json({message:'API route not found.'}));
 if(config.production){
   app.use(express.static(dist));
   app.get(/.*/,(req,res)=>res.sendFile(path.join(dist,'index.html')));
 }
 app.use((req,res)=>res.status(404).json({message:'Not found.'}));
 app.use((err,req,res,next)=>{
   if(res.headersSent)return next(err);
   if(err instanceof ZodError)return res.status(400).json({message:'Validation failed.',errors:err.issues.map(i=>({field:i.path.join('.'),message:i.message}))});
   if(err instanceof HttpError)return res.status(err.status).json({message:err.message});
   if(err.code===11000)return res.status(409).json({message:'A record with that value already exists.'});
   if(err.name==='CastError'||err.name==='ValidationError')return res.status(400).json({message:'Invalid data.'});
   if(err.type==='entity.parse.failed')return res.status(400).json({message:'Invalid JSON.'});
   if(err.status===413)return res.status(413).json({message:'Request too large.'});
   console.error(err.name,err.message);
   res.status(500).json({message:'An unexpected server error occurred.'});
 });
 return app;
}

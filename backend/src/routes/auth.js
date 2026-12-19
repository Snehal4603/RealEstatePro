import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/index.js';
import { registration, login } from '../utils/validation.js';
import { fail, publicUser } from '../utils/http.js';
import { authenticate, cookieName, cookieOptions, issueSession } from '../middleware/auth.js';
export function authRoutes(config) {
  const router=Router();
  router.post('/register',async(req,res)=>{
    const {name,email,password}=registration.parse(req.body);
    if(await User.exists({email})) fail(409,'Email is already registered.');
    const user=await User.create({name,email,passwordHash:await bcrypt.hash(password,12)});
    issueSession(res,user,config);
    res.status(201).json({user:publicUser(user)});
  });
  router.post('/login',async(req,res)=>{
    const {email,password,mode}=login.parse(req.body);
    const user=await User.findOne({email}).select('+passwordHash');
    if(!user || !await bcrypt.compare(password,user.passwordHash)) fail(401,'Invalid email or password.');
    res.json({user:publicUser(user),...issueSession(res,user,config,mode==='token')});
  });
  router.post('/logout',(req,res)=>{res.clearCookie(cookieName,cookieOptions(config));res.json({message:'Signed out.'});});
  router.get('/me',authenticate(config),(req,res)=>res.json({user:publicUser(req.user)}));
  return router;
}

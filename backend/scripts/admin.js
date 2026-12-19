import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {getConfig} from '../src/config/env.js';
import {User} from '../src/models/index.js';
import {registration} from '../src/utils/validation.js';
try{
 const {mongoUri}=getConfig();
 const {name,email,password}=registration.parse({name:process.env.ADMIN_NAME||'RealEstatePro Admin',email:process.env.ADMIN_EMAIL,password:process.env.ADMIN_PASSWORD});
 await mongoose.connect(mongoUri,{serverSelectionTimeoutMS:10000});await User.init();
 const existing=await User.findOne({email});
 if(existing){if(existing.role!=='admin')throw new Error('Email already belongs to a non-admin. Choose a different email.');console.log('Admin already exists; password unchanged.');}
 else {await User.create({name,email,passwordHash:await bcrypt.hash(password,12),role:'admin'});console.log('Administrator created:',email);}
}catch(e){console.error('Admin setup failed:',e.message);process.exitCode=1}finally{await mongoose.disconnect()}

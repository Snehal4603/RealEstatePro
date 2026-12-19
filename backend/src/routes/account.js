import { Router } from 'express';
import { User, Property, Inquiry } from '../models/index.js';
import { objectId, inquiryInput, inquiryStatus } from '../utils/validation.js';
import { fail } from '../utils/http.js';
export const accountRoutes=Router();
accountRoutes.get('/favorites',async(req,res)=>{
 const user=await User.findById(req.user._id).populate({path:'favorites',match:{status:'Available'}});
 res.json({items:user.favorites.filter(Boolean)});
});
accountRoutes.put('/favorites/:id',async(req,res)=>{
 const id=objectId.parse(req.params.id);
 if(!await Property.exists({_id:id,status:'Available'})) fail(404,'Property not found.');
 await User.updateOne({_id:req.user._id},{$addToSet:{favorites:id}});
 res.json({message:'Property saved.'});
});
accountRoutes.delete('/favorites/:id',async(req,res)=>{
 await User.updateOne({_id:req.user._id},{$pull:{favorites:objectId.parse(req.params.id)}});
 res.status(204).end();
});
accountRoutes.get('/inquiries',async(req,res)=>res.json({items:await Inquiry.find({user:req.user._id}).sort({createdAt:-1}).limit(100).lean()}));
accountRoutes.post('/inquiries',async(req,res)=>{
 const {propertyId,message,phone}=inquiryInput.parse(req.body);
 const property=await Property.findOne({_id:propertyId,status:'Available'});
 if(!property) fail(404,'Property not found.');
 const item=await Inquiry.create({user:req.user._id,property:propertyId,propertyTitle:property.title,message,phone});
 res.status(201).json({item});
});
export const adminAccounts=Router();
adminAccounts.get('/stats',async(req,res)=>{
 const [properties,available,users,inquiries,newInquiries]=await Promise.all([Property.countDocuments(),Property.countDocuments({status:'Available'}),User.countDocuments(),Inquiry.countDocuments(),Inquiry.countDocuments({status:'New'})]);
 res.json({properties,available,users,inquiries,newInquiries});
});
adminAccounts.get('/users',async(req,res)=>{
 const page=Math.max(1,Math.min(1000,Number.parseInt(req.query.page)||1));
 const [items,total]=await Promise.all([User.find().select('name email role createdAt').sort({createdAt:-1}).skip((page-1)*25).limit(25).lean(),User.countDocuments()]);
 res.json({items,total,page,pages:Math.ceil(total/25)});
});
adminAccounts.get('/inquiries',async(req,res)=>{
 const page=Math.max(1,Math.min(1000,Number.parseInt(req.query.page)||1));
 const [items,total]=await Promise.all([Inquiry.find().populate('user','name email').sort({createdAt:-1}).skip((page-1)*25).limit(25).lean(),Inquiry.countDocuments()]);
 res.json({items,total,page,pages:Math.ceil(total/25)});
});
adminAccounts.patch('/inquiries/:id',async(req,res)=>{
 const item=await Inquiry.findByIdAndUpdate(objectId.parse(req.params.id),inquiryStatus.parse(req.body),{returnDocument:'after',runValidators:true});
 if(!item)fail(404,'Inquiry not found.');res.json({item});
});

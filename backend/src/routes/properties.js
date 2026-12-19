import { Router } from 'express';
import { Property } from '../models/index.js';
import { propertyInput, searchInput, objectId } from '../utils/validation.js';
import { propertyQuery } from '../utils/search.js';
import { fail } from '../utils/http.js';
export async function listProperties(req,res,admin=false) {
 const v=searchInput.parse(req.query);
 const {filter,sort,skip}=propertyQuery(v,admin);
 const [items,total]=await Promise.all([Property.find(filter).sort(sort).skip(skip).limit(v.limit).lean(),Property.countDocuments(filter)]);
 res.json({items,total,page:v.page,limit:v.limit,pages:Math.ceil(total/v.limit)});
}
export const propertyRoutes=Router();
propertyRoutes.get('/',(req,res)=>listProperties(req,res));
propertyRoutes.get('/:id',async(req,res)=>{
 const item=await Property.findOne({_id:objectId.parse(req.params.id),status:'Available'});
 if(!item) fail(404,'Property not found.');
 res.json({item});
});
export const adminProperties=Router();
adminProperties.get('/',(req,res)=>listProperties(req,res,true));
adminProperties.post('/',async(req,res)=>res.status(201).json({item:await Property.create(propertyInput.parse(req.body))}));
adminProperties.put('/:id',async(req,res)=>{
 const item=await Property.findByIdAndUpdate(objectId.parse(req.params.id),propertyInput.parse(req.body),{returnDocument:'after',runValidators:true});
 if(!item) fail(404,'Property not found.');res.json({item});
});
adminProperties.delete('/:id',async(req,res)=>{
 const item=await Property.findByIdAndDelete(objectId.parse(req.params.id));
 if(!item) fail(404,'Property not found.');res.status(204).end();
});

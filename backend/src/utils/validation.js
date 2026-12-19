import { z } from 'zod';
import { idPattern } from './http.js';
const text = (min,max) => z.string().trim().min(min).max(max);
const email = z.string().trim().email().max(254).transform(v => v.toLowerCase());
const password = z.string().min(8).max(72).refine(v => Buffer.byteLength(v, 'utf8') <= 72, 'Password must be at most 72 UTF-8 bytes.');
export const registration = z.object({name:text(2,100),email,password}).strict();
export const login = z.object({email,password,mode:z.enum(['cookie','token']).default('cookie')}).strict();
export const objectId = z.string().regex(idPattern, 'Invalid ID.');
const image = z.string().max(1000).refine(v => /^https:\/\//i.test(v) || /^\/images\/[\w.-]+\.(jpg|jpeg|png|webp|svg)$/i.test(v), 'Use an HTTPS image URL or local /images/ path.');
export const propertyInput = z.object({
 title:text(3,120),description:text(10,4000),city:text(2,80),address:text(3,200),
 type:z.enum(['Apartment','Villa','House','Plot','Office']),purpose:z.enum(['Sale','Rent']),
 price:z.number().finite().positive().max(100000000000),bedrooms:z.number().int().min(0).max(30),
 bathrooms:z.number().int().min(0).max(30),area:z.number().finite().positive().max(10000000),
 images:z.array(image).max(8),amenities:z.array(text(1,80)).max(20),
 featured:z.boolean(),status:z.enum(['Available','Unavailable'])
}).strict();
const numberQuery = z.coerce.number().finite().min(0).max(100000000000);
export const searchInput = z.object({
 q:text(0,100).optional(),city:text(0,80).optional(),type:z.enum(['Apartment','Villa','House','Plot','Office']).optional(),
 purpose:z.enum(['Sale','Rent']).optional(),minPrice:numberQuery.optional(),maxPrice:numberQuery.optional(),
 featured:z.enum(['true','false']).optional(),sort:z.enum(['newest','priceAsc','priceDesc']).default('newest'),
 page:z.coerce.number().int().min(1).max(1000).default(1),limit:z.coerce.number().int().min(1).max(50).default(12)
}).strict().refine(v=>v.minPrice===undefined||v.maxPrice===undefined||v.minPrice<=v.maxPrice,{message:'Minimum price must not exceed maximum price'});
export const inquiryInput = z.object({propertyId:objectId,message:text(10,2000),phone:z.string().trim().max(30).optional()}).strict();
export const inquiryStatus = z.object({status:z.enum(['New','Contacted','Closed'])}).strict();

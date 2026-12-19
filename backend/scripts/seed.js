import mongoose from 'mongoose';
import {getConfig} from '../src/config/env.js';
import {Property} from '../src/models/index.js';
const samples=[
 ['green-residence','Greenview Residence','Pune','Baner','Apartment','Sale',9500000,3,2,1420,'apartment',true],
 ['olive-villa','The Olive Villa','Pune','Bavdhan','Villa','Sale',23500000,4,4,3200,'villa',true],
 ['urban-loft','Urban Loft','Mumbai','Powai','Apartment','Rent',55000,2,2,950,'interior',true],
 ['sunrise-house','Sunrise House','Nashik','Gangapur Road','House','Sale',7200000,3,2,1650,'house',false],
 ['orchard-villa','Orchard Retreat','Lonavala','Tungarli','Villa','Rent',85000,4,3,2800,'hero',false],
 ['skyline-office','Skyline Workspace','Pune','Hinjewadi','Office','Rent',65000,0,2,1450,'office',false],
 ['river-apartment','Riverside Apartment','Pimpri-Chinchwad','Wakad','Apartment','Sale',6800000,2,2,1050,'apartment',false],
 ['city-studio','City Studio','Mumbai','Andheri','Apartment','Rent',32000,1,1,550,'interior',false],
 ['garden-house','Garden Courtyard Home','Pune','Kothrud','House','Sale',14500000,3,3,1900,'house',false],
 ['maple-villa','Maple Grove Villa','Nashik','Indira Nagar','Villa','Sale',16800000,4,3,2500,'villa',false],
 ['business-suite','Business District Suite','Pune','Kharadi','Office','Sale',11000000,0,2,1600,'office',false],
 ['lake-apartment','Lakeside Apartment','Thane','Hiranandani Estate','Apartment','Rent',42000,2,2,1100,'apartment',false],
 ['metro-apartment','Metro View Apartment','Pune','Aundh','Apartment','Rent',28000,2,2,1000,'interior',false]
];
try{
 const {mongoUri}=getConfig();await mongoose.connect(mongoUri,{serverSelectionTimeoutMS:10000});await Property.init();
 let added=0;
 for(const [demoKey,title,city,address,type,purpose,price,bedrooms,bathrooms,area,image,featured] of samples){
  const result=await Property.updateOne({demoKey},{$setOnInsert:{demoKey,title,city,address,type,purpose,price,bedrooms,bathrooms,area,featured,status:'Available',description:'Fictional demonstration listing for RealEstatePro. Explore a thoughtfully presented '+type.toLowerCase()+' in '+address+', '+city+'. Images are illustrative, not photographs of a verified listing.',images:['/images/'+image+'.jpg',...(type==='Office'?[]:['/images/interior.jpg'])],amenities:type==='Office'?['Parking','Security','Wi-Fi']:['Parking','Security','Natural light']}},{upsert:true,runValidators:true});
  added+=result.upsertedCount;
 }
 console.log('Seed completed: '+added+' new listings; existing listings preserved.');
}catch(e){console.error('Seed failed:',e.message);process.exitCode=1}finally{await mongoose.disconnect()}

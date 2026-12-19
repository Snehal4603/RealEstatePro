// Run explicitly: set TEST_MONGODB_URI to an isolated test MongoDB server, then npm run test:db.
// A randomly named temporary database is created and dropped; never pass production credentials.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import {randomUUID} from 'node:crypto';
import {createApp} from '../src/app.js';
import {User,Property,Inquiry} from '../src/models/index.js';
test('database-backed property, authentication, favorites and inquiry lifecycle',{skip:!process.env.TEST_MONGODB_URI},async()=>{
 const dbName='realestatepro_test_'+randomUUID().replaceAll('-','');
 await mongoose.connect(process.env.TEST_MONGODB_URI,{dbName,serverSelectionTimeoutMS:10000});
 try{
 await Promise.all([User.init(),Property.init(),Inquiry.init()]);
 const app=createApp({production:false,jwtSecret:'database-test-secret-12345678901234567890',origin:'http://localhost:5173'});
 const agent=request.agent(app),admin=request.agent(app);
 const password='IntegrationPassword123';
 assert.equal((await agent.post('/api/auth/register').send({name:'Integration User',email:'user@example.com',password})).status,201);
 await User.create({name:'Integration Admin',email:'admin@example.com',passwordHash:await bcrypt.hash(password,4),role:'admin'});
 assert.equal((await admin.post('/api/auth/login').send({email:'admin@example.com',password})).status,200);
 const data={title:'Integration Home',description:'A sample property for testing.',city:'Pune',address:'Test Road',type:'House',purpose:'Sale',price:4500000,bedrooms:2,bathrooms:2,area:1000,images:[],amenities:[],featured:true,status:'Available'};
 assert.equal((await agent.post('/api/admin/properties').send(data)).status,403);
 const created=await admin.post('/api/admin/properties').send(data);assert.equal(created.status,201);const id=created.body.item._id;
 assert.equal((await request(app).get('/api/health')).status,200);
 const list=await request(app).get('/api/properties?city=Pune&limit=1');assert.equal(list.body.total,1);
 assert.equal((await request(app).get('/api/properties/'+id)).status,200);
 assert.equal((await agent.put('/api/account/favorites/'+id)).status,200);
 assert.equal((await agent.put('/api/account/favorites/'+id)).status,200);
 assert.equal((await agent.get('/api/account/favorites')).body.items.length,1);
 const inquiry=await agent.post('/api/account/inquiries').send({propertyId:id,message:'Please arrange a visit.'});assert.equal(inquiry.status,201);
 assert.equal((await admin.patch('/api/admin/inquiries/'+inquiry.body.item._id).send({status:'Contacted'})).status,200);
 assert.equal((await agent.get('/api/account/inquiries')).body.items[0].status,'Contacted');
 assert.equal((await admin.put('/api/admin/properties/'+id).send({...data,price:4200000})).body.item.price,4200000);
 assert.equal((await agent.delete('/api/account/favorites/'+id)).status,204);
 assert.equal((await admin.delete('/api/admin/properties/'+id)).status,204);
 assert.equal((await request(app).get('/api/properties/'+id)).status,404);
 }finally{await mongoose.connection.dropDatabase();await mongoose.disconnect()}
});

import {test,afterEach} from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import {createApp} from '../src/app.js';
import {User,Property,Inquiry} from '../src/models/index.js';
import {propertyQuery} from '../src/utils/search.js';
import {searchInput,propertyInput} from '../src/utils/validation.js';
const secret='test-secret-only-123456789012345678901234567890';
const app=createApp({production:false,jwtSecret:secret,origin:'http://localhost:5173'});
const id='507f1f77bcf86cd799439011';
const prop={title:'Test Home',description:'A test property description.',city:'Pune',address:'Test Road',type:'House',purpose:'Sale',price:5000000,bedrooms:2,bathrooms:2,area:1200,images:[],amenities:[],featured:false,status:'Available'};
const user={_id:id,name:'Test User',email:'test@example.com',role:'user'};
const token=()=>jwt.sign({sub:id},secret,{expiresIn:'1h'});
const auth=()=>({Authorization:'Bearer '+token()});
test('health reflects disconnected database',async()=>{const r=await request(app).get('/api/health');assert.equal(r.status,503);assert.equal(r.body.database,'disconnected')});
test('unknown API is JSON 404',async()=>{const r=await request(app).get('/api/missing');assert.equal(r.status,404);assert.match(r.headers['content-type'],/json/)});
test('invalid signup and role injection are rejected',async()=>{const r=await request(app).post('/api/auth/register').send({name:'Test',email:'test@example.com',password:'TestPassword1',role:'admin'});assert.equal(r.status,400)});
test('registration hashes password and excludes it from response',async t=>{
 t.mock.method(User,'exists',async()=>false);
 t.mock.method(User,'create',async data=>{assert.equal(data.role,undefined);assert(await bcrypt.compare('TestPassword1',data.passwordHash));return {...user,passwordHash:data.passwordHash}});
 const r=await request(app).post('/api/auth/register').send({name:'Test User',email:'test@example.com',password:'TestPassword1'});
 assert.equal(r.status,201);assert.equal(r.body.user.role,'user');assert.equal(r.body.user.passwordHash,undefined);assert.match(r.headers['set-cookie'][0],/HttpOnly/);assert.match(r.headers['set-cookie'][0],/SameSite=Lax/);
});
test('duplicate registration is 409',async t=>{t.mock.method(User,'exists',async()=>true);const r=await request(app).post('/api/auth/register').send({name:'Test User',email:'test@example.com',password:'TestPassword1'});assert.equal(r.status,409)});
test('login rejects incorrect password, returns bearer token only on request',async t=>{
 const hash=await bcrypt.hash('TestPassword1',4);
 t.mock.method(User,'findOne',()=>({select:async()=>({...user,passwordHash:hash})}));
 const wrong=await request(app).post('/api/auth/login').send({email:user.email,password:'WrongPassword1'});assert.equal(wrong.status,401);
 const ok=await request(app).post('/api/auth/login').send({email:user.email,password:'TestPassword1',mode:'token'});assert.equal(ok.status,200);assert.equal(jwt.verify(ok.body.token,secret).sub,id);assert.equal(ok.headers['set-cookie'],undefined);
});
test('logout clears session cookie',async()=>{const r=await request(app).post('/api/auth/logout');assert.equal(r.status,200);assert.match(r.headers['set-cookie'][0],/rep_session=;/)});
test('private route requires valid JWT',async()=>{assert.equal((await request(app).get('/api/account/favorites')).status,401);assert.equal((await request(app).get('/api/auth/me').set('Authorization','Bearer broken')).status,401)});
test('role is fetched from database and ordinary user cannot create property',async t=>{
 t.mock.method(User,'findById',async()=>user);
 assert.equal((await request(app).post('/api/admin/properties').set(auth()).send(prop)).status,403);
});
test('admin can create property and gets validation failure on invalid data',async t=>{
 t.mock.method(User,'findById',async()=>({...user,role:'admin'}));
 t.mock.method(Property,'create',async data=>({...data,_id:id}));
 const r=await request(app).post('/api/admin/properties').set(auth()).send(prop);assert.equal(r.status,201);assert.equal(r.body.item.title,prop.title);
 assert.equal((await request(app).post('/api/admin/properties').set(auth()).send({...prop,price:-1})).status,400);
});
test('admin update, deletion and missing property handling',async t=>{
 t.mock.method(User,'findById',async()=>({...user,role:'admin'}));
 t.mock.method(Property,'findByIdAndUpdate',async (given,data,opts)=>{assert.equal(given,id);assert.equal(opts.runValidators,true);return {_id:id,...data}});
 t.mock.method(Property,'findByIdAndDelete',async given=>given===id?{_id:id}:null);
 assert.equal((await request(app).put('/api/admin/properties/'+id).set(auth()).send(prop)).status,200);
 assert.equal((await request(app).delete('/api/admin/properties/'+id).set(auth())).status,204);
 assert.equal((await request(app).delete('/api/admin/properties/507f1f77bcf86cd799439012').set(auth())).status,404);
});
test('search escapes regex, constrains visibility and applies pagination',()=>{
 const v=searchInput.parse({q:'.*',purpose:'Sale',page:'2',limit:'10',minPrice:'100',sort:'priceAsc'});const x=propertyQuery(v);
 assert.equal(x.filter.status,'Available');assert.equal(x.filter.$or[0].title.test('random'),false);assert.equal(x.filter.$or[0].title.test('.*'),true);assert.equal(x.skip,10);assert.equal(x.sort.price,1);
});
test('public property search returns pagination envelope',async t=>{
 t.mock.method(Property,'find',filter=>{assert.equal(filter.status,'Available');return {sort:()=>({skip:()=>({limit:()=>({lean:async()=>[prop]})})})}});
 t.mock.method(Property,'countDocuments',async()=>21);
 const r=await request(app).get('/api/properties?limit=10&page=2');assert.equal(r.status,200);assert.equal(r.body.pages,3);assert.equal(r.body.page,2);
});
test('invalid price range and invalid ID produce 400',async()=>{assert.equal((await request(app).get('/api/properties?minPrice=20&maxPrice=10')).status,400);assert.equal((await request(app).get('/api/properties/bad')).status,400)});
test('favorite uses atomic addToSet and removal uses pull',async t=>{
 t.mock.method(User,'findById',async()=>user);t.mock.method(Property,'exists',async()=>true);
 let calls=[];t.mock.method(User,'updateOne',async(_,update)=>{calls.push(update)});
 assert.equal((await request(app).put('/api/account/favorites/'+id).set(auth())).status,200);
 assert.equal((await request(app).delete('/api/account/favorites/'+id).set(auth())).status,204);
 assert.deepEqual(calls,[{$addToSet:{favorites:id}},{$pull:{favorites:id}}]);
});
test('inquiry belongs to authenticated user and retains title',async t=>{
 t.mock.method(User,'findById',async()=>user);t.mock.method(Property,'findOne',async()=>prop);
 t.mock.method(Inquiry,'create',async data=>{assert.equal(data.user,id);assert.equal(data.propertyTitle,prop.title);return {...data,_id:id}});
 const r=await request(app).post('/api/account/inquiries').set(auth()).send({propertyId:id,message:'Please arrange a visit.'});assert.equal(r.status,201);
});
test('unsafe cross-origin requests and malformed JSON are rejected',async()=>{
 assert.equal((await request(app).post('/api/auth/logout').set('Origin','https://other.example')).status,403);
 assert.equal((await request(app).post('/api/auth/login').set('Content-Type','application/json').send('{')).status,400);
});
test('property image validation rejects script URLs',()=>assert.equal(propertyInput.safeParse({...prop,images:['javascript:alert(1)']}).success,false));

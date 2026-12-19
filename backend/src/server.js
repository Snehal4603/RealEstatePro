import mongoose from 'mongoose';
import { getConfig } from './config/env.js';
import { createApp } from './app.js';
try {
 const config=getConfig();
 await mongoose.connect(config.mongoUri,{serverSelectionTimeoutMS:10000});
 console.log('MongoDB connected');
 const server=createApp(config).listen(config.port,()=>console.log('RealEstatePro API listening on port '+config.port));
 function shutdown(){server.close(async()=>{await mongoose.disconnect();process.exit(0);});}
 process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);
} catch(error){console.error('Startup failed:',error.message);process.exitCode=1;}

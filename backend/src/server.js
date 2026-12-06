import mongoose from 'mongoose';
import app from './app.js';
import {env} from './config/env.js';

await mongoose.connect(env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
console.log('Connected to MongoDB');

const server=app.listen(env.PORT,()=>console.log('API listening on :${env.PORT}'));

// Graceful shutdown: stop taking requests, let in-flight ones finish, close the DB.
// Docker sends SIGTERM on `docker compose stop` and during rolling deploys.
const shutdown=(signal)=>{
    console.log('${signal}received,shutting down');
    server.close(async()=>{
        await mongoose.disconnect();
        process.exit(0);

    });
    setTimeout(()=>process.exit(1),10_000).unref(); // force-exit if something hangs
};
['SIGTERM','SIGINT'].forEach((s)=>process.on(s,()=>shutdown(s)));
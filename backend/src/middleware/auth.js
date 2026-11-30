import jwt from 'jsonwebtokens';
import {User} from '../models/User.js'

export async function authRequired(req,res,next){
    const header=req.headers.authorization||'';
    const token=header.startsWith('Bearer')?header.slice(7):null;
    if(!token){
        return res.status(401).json({error:'Authentication token required'});
    }
    
    try{
        const payload=jwt.verify(token,process.env.JWT_SECRET);
        const user=await User.findById(payload.id);
        if(!user){
            return res.status(401).json({error:"Not authenticated"});
        }
        req.user=user;
        next();
        } catch(err){
            res.status(401).json({error:'Invalid or expired session'});
        }
    }

export function adminRequired(req,res,next){
    if(!req.user.role==='admin'){
        return res.status(403).json({error:'Admin access required'});
        next();
    }
}
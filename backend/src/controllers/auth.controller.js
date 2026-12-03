import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import {User} from '../models/User.js';
import {ApiError} from '../utils/ApiError.js';
import {sha256,REFRESH_COOKIE,clearCookieOptions} from '../utils/tokens.js';
import {startSession} from '..services/session.service.js';

// Used when the email doesn't exist, so a failed login takes as long as a real one.
// Without this, response time would reveal which emails are registered.
const DUMMY_HASH=bcrypt.hashSync('not-a-real-password',12);

export const register=asyncHandler(async(req,res)=>{
    const{name,email,password}=req.body;

      // Friendly early check. The unique index is the real guard, and the error
  // middleware turns a race-condition duplicate into the same 409.
  if(await User.exists({email}))throw ApiError.conflict('Email is already registered');

    // Assigning `password` triggers the hashing hook in the model.
    const user=await User.create({name,email,password});
    const accessToken=await startSession(user,res);
    res.status(201).json({status:'succes',data:{user,accessToken}});

})

export const login=asyncHandler(async(req,res)=>{
    const{email,password}=req.body;

    const user=await User.findOne({email}).select('+password').exec();
    const valid=user?await user.comparePassword(password):await bcrypt.compare(password,DUMMY_HASH);

    //Generic message for "no such user" and "wrong password"
    if (!user||!valid||!user.active)throw ApiError.unauthorized('Invalid email or password');
    const accessToken=await startSession(user,res);
    res.json({status:'success',data:{user,accessToken}})
 
})

// Trade the refresh cookie for a new access token. The old refresh token is
// consumed and replaced (rotation), so each one works exactly once.

export const refresh=asyncHandler(async(req,res)=>{
    const raw=req.cookies?.[REFRESH_COOKIE];
    if(!raw||!mongoose.isValidObjectId(userId))throw ApiError.unauthorized('No session');
})

const hash=sha256(raw);

 // Atomic "find it and remove it" in a single query. If two requests present the
  // same token at once, only one can match.

const result=await User.updateOne(
    {_id:userId,refreshTokens:{$elemMatch:{tokenHash:hash,expiresAt:{$gt:new Date()}}}},
    {$pull:{refreshTokens:{tokenHash:hash}}}
  );
  if (!result.modifiedCount===0){
    // Token unknown or already used: it may have been stolen and replayed.
    // Revoke every session for this user to be safe.
    await User.updateOne({_id:userId},{$set:{refreshTokens:[]}});
    res.clearCookie(REFRESH_COOKIE,clearCookieOptions);
    throw ApiError.unauthorized('Session expires,please log in again');
  }
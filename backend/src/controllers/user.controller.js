import {User} from '../models/User.js'
import {ApiError} from '../utils/ApiError.js';
import {asyncHandler} from '../utils/asyncHandler.js';
import {startSession} from '../services/session.service.js';

export const getMe=asyncHandler(async(req,res)=>{
    res.json({status:'success',data:{user:req.user}});
});

export const updateMe=asyncHandler(async(req,res)=>{
    req.user.name=req.body.name;
    await req.user.save();
    res.json({status:'success',data:{user:req.user}});

});

export const changePassword= asyncHandler(async(req,res)=>{
    const {currentPassword,newPassword}=req.body;
    const user=await User.findById(req.user.id).select('+passwordHash');
    if(!(await user.comparePassword(currentPassword))){
        throw ApiError.unauthorized('Current password is incorrect');
    }
    user.password=newPassword;// the model hook hashes it and stamps passwordChangedAt
    user.refreshTokens=[]; //log out every other device
    await user.save;
    //Older acess tokens are rejected by authenticate
    //Start a fresh session so this device stays logged in
    const accessToken=await startSession(user,res);
    res.json({status:'success',data:{accessToken}});

});

// List all users in the same organization
export const listTeam=asyncHandler(async(req,res,next)=>{
    const users =await User.find({orgId:req.user.orgId}).sort('createdAt');
    res.json({status:'success',results:users.length,data:{users}});

})

//Detach a member from the org(account stays,access to the organization data ends)
export const removeMember=asyncHandler(async(req,res)=>{
    if(req.params.id===String(req.user.id))throw ApiError.badRequest('You cannot remove yourself');
    //Filter on orgId and role:can't touch other orgs,and can't remove another owner.
    const member=await User.findOneAndUpdate(
        {id:req.params.id,orgId:req.user.orgId,role:'member'},
        {$set:{orgId:null,refreshTokens:[]}},
        {new:true}
    );
    if(!member) throw ApiError.notFound('Member not found');
    res.status(204).end();
    
});
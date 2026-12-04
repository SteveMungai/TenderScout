import {Organization} from '../models/Organization.js';
import ApiError from '../utils/ApiError.js';
import {asyncHandler} from '../utils/asyncHandler.js';

// Onboarding: a user with no organization creates theirs and becomes its owner.
export const createOrg=asyncHandler(async(req,res)=>{
    if(req.user.orgId) throw ApiError.conflict('You already belong to an organization');

      // ownerId comes from the logged-in user, never from the request body.
    const org=await Organization.create({...req.body,ownerId:req.user._id});

      // Link the user to the new org. (Two writes: if the second failed you'd have an orphan org.
    // A MongoDB transaction fixes that; Atlas and the local Atlas image both support them.)
    req.user.orgId=org._id;
    req.user.role='owner';
    await req.user.save();
    res.status(201).json({status:'success',data:{organization:org}});

})

export const getMyOrg=asyncHandler(async(req,res)=>{
    const org=await Organization.findById(req.user.orgId);
    if(!org) throw ApiError.notFound('Organization not found');
    res.json({status:'success',data:{organization:org}});
})

  // $set changes only the fields that were sent. runValidators applies the schema's
  // rules (enums, lengths) to update operations, which Mongoose skips by default.

export const updateMyOrg=asyncHandler(async(req,res)=>{
    const org=await Organization.findByIdAndUpdate(
        req.user.orgId,
        {$set:req.body},
        {new:true,runValidators:true}
    );
    if(!org) throw ApiError.notFound('Organization not found');
    res.json({status:'success',data:{organization:org}});
})
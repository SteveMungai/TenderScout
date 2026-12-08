import {Match} from '../models/Match.model.js';
import {Organization} from '../models/Organization.model.js';
import {ApiError} from '../utils/ApiError.js';
import {asyncHandler} from '../utils/asyncHandler.js';
import {refreshMatchesForOrg} from '../services/matching.service.js';

// Which fields of the opportunity to include in list results (keeps responses small).
const LIST_FIELDS = 'title funder type deadline budget sectors country status';

// Every query below includes orgId: req.user.orgId. That one filter is what stops
// one organization from ever seeing another's matches.

export const listMatches=asyncHandler(async(req,res)=>{
    const {status,minScore,page,limit}=req.validatedQuery;
    const filter={orgId:req.user.orgId,status:status??{$ne:'dismissed'}};
    if (minScore!=null)filter.score={$gte:minScore};

    const [items,total]=await Promise.all([
        Match.find(filter)
        .sort('-score')
        .skip((page-1)*limit)
        .limit(limit)
        .populate('opportunityId',LIST_FIELDS),// replaces the id with the actual document
        Match.countDocuments(filter),
    ]);
    res.json({status:'success',results:items.length,total,page,totalPages:Math.ceil(total/limit),data:{matches:items}});
})

export const getMatch=asyncHandler(async(req,res)=>{
    const match=await Match.findOne({_id:req.params.id,orgId:req.user.orgId}).populate('opportunityId');
    if (!match) throw ApiError.notFound('Match not found');
    res.json({status:'success',data:{match}});
});

export const updateMatch=asyncHandler(async(req,res)=>{
    const match=await Match.findOneAndUpdate(
        {_id:req.params.id,orgId:req.user.orgId},
        {$set:{status:req.body.status}},
        {new:true}
    );
    if (!match) throw ApiError.notFound('Match not found');
    res.json({status:'success',data:{match}});
})

// Recompute matches for the caller's org. Later the worker will do this automatically
// when new opportunities arrive; for now this button lets you see the engine work.

export const refreshMatches=asyncHandler(async(req,res)=>{
    const org=await Organization.findById(req.user.orgId);
    if (!org) throw ApiError.notFound('Organization not found');
    const summary=await refreshMatchesForOrg(org);
    res.json({status:'success',data:summary});
});

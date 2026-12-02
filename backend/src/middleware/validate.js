import {ApiError}from '../utils/ApiError.js';

// Usage: validate({ params: schema, body: schema, query: schema })
// On success the parsed (cleaned, trimmed, defaulted) data replaces the raw input,
// so controllers only ever see validated values.

export const validate=(schemas)=> (req,res,next)=> {
    for(const key of ['params', 'body', 'query']){
        if(!schemas[key])continue;
        const result = schemas[key].safeParse(req[key]);
        if(!result.success){
         return next(new ApiError(422,'Validation failed',result.error.flatten().fieldErrors));
    }

    //Express makes req.query read-only,so parsed query values go on req.validatedQuery
    if (key==='query')req.validatedQuery=result.data;
    else req[key]=result.data;
    }
    next();
};
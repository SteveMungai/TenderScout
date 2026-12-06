import {ApiError} from '../utils/ApiError.js';
import {env} from '../config/env.js';

export const notFound=(req,res,next)=>
    next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));

// Express recognises error middleware by its 4 arguments. Keep all four.
export const errorHandler=(err,req,res,next)=>{
    let status=err.status||500;
    let message=err.message;
    let details=err.details;

    // Translate common database errors into proper HTTP responses.
    if (err.code===11000){
         // unique index violation (e.g. two signups racing)
         status=409;
         message='A record with that value already exists';
         details=undefined;
    }else if (err.name==='CastError'){
        // malformed ObjectId
        status=400;
        message='Invalid ${err.path}';

    }else if (err.name==='ValidationError'){
        //Mongoose schema validation
        status=422;
        message='Validation failed';
        details=Object.fromEntries(Object.entries(err.errors).map((k,v)=>[k,v.message]));
    }

    if(status>=500){
        console.error(err);
        if(env.NODE_ENV==='production')message='Internal server error';
    }

    res.status(status).json({
        status:'error',
        message,
        ...(details && {details}),
        ...(env.NODE_ENV!=='production' && {stack:err.stack}),

    });
}
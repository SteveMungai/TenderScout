//This wrapper forwards any error to next() so that the error middleware sees it.
export const asyncHandler=(fn)=>(req,res,next)=>
    Promise.resolve(fn(req,res,next)).catch(next);
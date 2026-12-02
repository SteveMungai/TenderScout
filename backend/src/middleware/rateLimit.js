import rateLimit from 'express-rate-limit'

//Slows down password guessing and counts are kept int the process's memory

export const authLimiter=rateLimit({
    windowsMs:15*60*1000,
    limit:20,
    standarHeaders:'draft-7',
    legacyHeaders:false,
    message:{status:'error',message:'Too many attempts,please try again later'},

});
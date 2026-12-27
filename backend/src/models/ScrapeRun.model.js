import mongoose from 'mongoose';

const scrapeRunSchema= new mongoose.Schema({
    sourceId:{type:mongoose.Schema.Types.ObjectId,ref:'Source',required:true,index:true},
    startedAt:{type:Date,default:Date.now},
    finishedAt:Date,
    found:{type:Number,default:0},
    newCount:{type:Number,default:0},
    updatedCount:{type:Number,default:0},
    errors:[String],
})

export const ScrapeRun=mongoose.model('ScrapeRun',scrapeRunSchema);

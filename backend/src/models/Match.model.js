import mongoose from 'mongoose';
import {MATCH_STATUSES,CHECKLIST_STATUSES} from '../config/constants.js';

const {Schema} =mongoose;

// A Match links ONE organization to ONE opportunity. It is the "join table" that
// resolves the many-to-many relationship, and it carries data of its own
// (score, reasons, the user's workflow status).

const matchSchema=new Schema({
    orgId: {type:Schema.Types.ObjectId,ref: 'Organization',required:true},
    opportunityId: {type:Schema.Types.ObjectId,ref: 'Opportunity',required:true},
    score: {type:Number,min:0,max:100,required:true},
    reasons:[String],
    gaps:[String],
    checklist: [
        {
            _id: false,item:String,status:{type:String,enum:CHECKLIST_STATUSES,default:'unknown'},

        }
    ],
    status: {type:String,enum:MATCH_STATUSES,default:'new'},
    notifiedAt: Date},
    {timestamps:true});

matchSchema.index({orgId:1,opportunityId:1},{unique:true}); // one match per pair
matchSchema.index({ orgId: 1, status: 1, score: -1 });               // "my new matches, best first"

export const Match = mongoose.model('Match', matchSchema);
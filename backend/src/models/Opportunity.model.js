import mongoose from 'mongoose';
import {OPP_TYPES} from '../config/constants.js';

const {Schema}=mongoose;
const tag={type:String,lowercase:true,trim:true};

const opportunitySchema=new Schema(
    {
        sourceId:{type: Schema.Types.ObjectId,ref:'Source', required:true},
        externalId:{type:String,required:true}, //the ID the source site uses
        url:String,
        contentHash: String, //hash of the text,to detect changes and duplicates
        title:{type:String,required:true,trim:true},
        type:{type:String,enum:OPP_TYPES,required:true},
        funder:String,
        country:{type:String,default:'Kenya'},
        regions:[tag], //empty=nationwide
        sectors:{type:[tag],index:true},
        //Nested object (not a sub-document): stored inline,no _id.
        budget:{min:Number,max:Number,currency:{type:String,default:'KES',uppercase:true}},
        deadline:{type:Date,required:true},
        publishedAt:Date,
        eligibility:[String],
        requiredDocuments:[String],
        evaluationCriteria:[{_id:false,criterion:String,weight:Number}],
        summary:String,
        //Heavy fields are hidden by default; ask for them with .select('+rawText').
        rawText:{type:String,select:false},
        embedding:{type:[Number],select:false},
        status:{type:String,enum:['open','closed','awarded'],default:'open'},
        extractionStatus:{type:String,enum:['pending','done','failed'],default:'pending'},
    },{timestamps:true}
);

//Indexes are what make queries fast. Each one matches a query we actually run.
opportunitySchema.index({sourceId:1,externalId:1},{unique:true}); //no duplicates per source
opportunitySchema.index({status:1,deadline:1});                       //"open and closing soonest"
opportunitySchema.index({title:'text',summary:'text'});               //keyword search ($text)
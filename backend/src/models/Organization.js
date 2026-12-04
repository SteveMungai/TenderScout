import mongoose from 'mongoose';
import {OPP_TYPES,ORG_TYPES} from '../config/constants.js';
const {schema}=mongoose;
// Lowercase + trim on every tag array so "ICT", "ict " and "Ict" all become "ict".
// Matching compares strings exactly, so normalising on the way IN is what makes it work.
const tag={type:String,lowercase: true,trim:true};

// A sub-document: lives inside the organization, has its own _id, no separate collection.
const pastProjectSchema=new schema({
    title:{type:String,required:true,trim:true},
    client:{type:String,trim:true},
    value:Number,
    year:Number,
    summary:{type:String,maxLength:2000},
})

const organizationSchema=new mongoose.schema(
    {

        ownerId:{type:Schema.Types.ObjectId,ref:'User',required:true},
        name:{type:String,required:true,trim:true,maxLength:120},
        type:{type:String,enum:ORG_TYPES,required:true},
        country:{type:String,required:true,trim:true},
        regions:{tag},
        sectors:{type:[tag],index:true},
        capabilities:{type:String,maxLength:4000},
        certifications:{tag},
        annualTurnoverRange:String,
        teamSize:Number,
        pastProjects:[pastProjectSchema],
        preferences:{
            minValue:Number,
            maxValue:Number,
            currency:{type:String,default:'KES',uppercase:true},
            OpportunityTypes:{type:[{type:String,enum:OPP_TYPES}],default:OPP_TYPES},
            excludeKeywords:[tag]
        },
        alertSettings:{
            frequency:{type:String,enum:['daily','weekly','instant'],default:'weekly'},
            channels:{type:[String],default:['email']}
        },
        // Filled by the embedding service later. select:false keeps 1,500+ numbers out of every query.
        profileEmbedding:{type:[Number],select:false},
    },
    {
        timestamps:true
    }
)

export const Organization=mongoose.model('Organization',organizationSchema);
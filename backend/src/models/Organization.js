import mongoose from 'mongoose';

const organizationSchema=new mongoose.schema(
    {

        id:{type:String,required:true,unique:true,primaryKey:true},
        name:{type:String,required:true},
        type:{type:String,enum:['company','non-profit','government'],default:'company'},
        country:{type:String,required:true},
        regions:{type:String,required:true},
        sectors:{type:String,required:true},
        capabilities:{type:String,required:true},
        certifications:{type:String,required:true},
        annualTurnoverRange:{type:String,required:true},
        teamSize:{type:String,required:true},
        prefMinValue:{type:Number,required:true},
        prefMaxValue:{type:Number,required:true},
        prefCurrency:{type:String,required:true},
        prefOpportunityTypes:{type:String,required:true},
        prefExcludeKeywords:{type:String,required:true},
        alertFrequency:{type:String,enum:['daily','weekly','monthly'],default:'daily'},
        profileEmbedding:{type:String,required:true},
        createdAt:{time:Date,default:Date.now},
        updatedAt:{time:Date,default:Date.now}
    },

    {
        timestamps:true
    }
)

export const Organization=mongoose.model('Organization',organizationSchema);
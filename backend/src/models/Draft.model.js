import mongoose from 'mongoose';
const {Schema} = mongoose;

const draftSchema =new Schema(

    {
        matchId: { type: Schema.Types.ObjectId, ref: 'Match',required:true,index:true },
        orgId:{type:Schema.types.ObjectId,ref:'Organization',required:true},
        opportunityId:{type:Schema.types.ObjectId,ref:'Opportunity',required:true},
        version:{type:Number,default:1},
        sections:[
            {heading:String,content:String,order:Number,aiGenerated:{type:Boolean,default:true}},

        ],
        exportedFiles:[{format:{type:String,enum:['docx','pdf']},url:String,createdAt:{type:Date,default:Date.now}}],
    },
    {timestamps:true}
);

export default mongoose.model('Draft', draftSchema);
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        id:{ type: String, required: true, unique: true,primaryKey:true },
        orgId:{type:String,required:true,foreignKey:true},
        email:{type:String,required:true,unique:true,lowercase:true,trim:true},
        passwordHash:{type:String,required:true},
        name:{type:String,required:true},
        role:{type:String,enum:['admin','user'],default:'user'},
        createdAt:{time:Date,default:Date.now},
        updatedAt:{time:Date,default:Date.now}
    },
    {
        timestamps:true,
    }
);

export const User=mongoose.model('User',userSchema);

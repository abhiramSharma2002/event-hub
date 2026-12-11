import mongoose from "mongoose";

const organizationSchema = new mongoose.Schema({
    name : {type : String , required: true, trim:true},
    email :{type : String , required: true, trim:true, unique : true , lowercase:true},
    phone : {type : String, required : true },
    passwordHash: { type: String , required : true , select : false},

    logo : { type: String },
    description : { type : String , default :""},
    isActive :{type : Boolean , default : true},

},
{
    timestamps:true,
    toJSON:{
        transform: (doc , ret)=>{
            delete ret.passwordHash;
            return ret;
        },
    },
}
);

export default mongoose.model("Organization", organizationSchema);


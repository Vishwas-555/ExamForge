
const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true
    },
    password:{
        type:String,
        select:false
    },
    googleId:{
        type:String,
        unique:true,
        sparse:true
    },
    role:{
        type:String,
        enum:["STUDENT","INSTRUCTOR","ADMIN"],
        default:"STUDENT"
    },
    isActive:{
        type:Boolean,
        default:true
    }
},{
    timestamps:true
})
const User = mongoose.model("User",userSchema)

module.exports = User
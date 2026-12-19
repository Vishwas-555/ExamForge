const mongoose=require("mongoose")

const resultSchema=new mongoose.Schema({
    attempt:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Attempt",
        required:true,
        unique:true
    },
    student:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    exam:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Exam",
        required:true
    },
    obtainedMarks:{
        type:Number,
        required:true,
        min:0
    },
    totalMarks:{
        type:Number,
        required:true,
        min:0
    },
    passingMarks:{
        type:Number,
        required:true,
        min:0
    },
    result:{
        type:String,
        enum:["PASS","FAIL"],
        required:true
    },
    isPublished:{
        type:Boolean,
        default:false
    },
    publishedAt:{
        type:Date,
        default:null
    }
},{timestamps:true})

const Result=mongoose.model("Result",resultSchema)
module.exports=Result
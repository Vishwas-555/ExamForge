const mongoose=require("mongoose")

const questionSchema=new mongoose.Schema({
    questionText:{
        type:String,
        required:true,
        trim:true
    },
    type:{
        type:String,
        enum:["MCQ","MULTI_SELECT","TRUE_FALSE","DESCRIPTIVE"],
        required:true
    },
    options:{
        type:[String],
        default:[]
    },
    correctAnswers:{
        type:[String],
        default:[]
    },
    difficulty:{
        type:String,
        enum:["EASY","MEDIUM","HARD"],
        default:"MEDIUM"
    },
    marks:{
        type:Number,
        required:true,
        min:0.1
    },
    negativeMarks:{
        type:Number,
        default:0,
        min:0
    },
    subject:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Subject",
        required:true
    },
    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    isActive:{
        type:Boolean,
        default:true
    }
},{
    timestamps:true
})

const Question=mongoose.model("Question",questionSchema)
module.exports=Question
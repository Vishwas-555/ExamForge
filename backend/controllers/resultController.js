const mongoose=require("mongoose")
const Result=require("../models/Result")
const Exam=require("../models/Exam")

const getMyResults=async(req,res)=>{
    try{
        const results=await Result.find({
            student:req.user._id,
            isPublished:true
        })
        .populate("exam","title subject")
        .sort({createdAt:-1})

        res.status(200).json({
            success:true,
            message:"Your published results fetched successfully",
            data:{results}
        })
    }catch(error){
        res.status(500).json({
            success:false,
            message:"Failed to fetch results"
        })
    }
}

const getResultById=async(req,res)=>{
    try{
        const {resultId}=req.params
        if(!mongoose.Types.ObjectId.isValid(resultId)){
            return res.status(400).json({
                success:false,
                message:"Invalid result ID"
            })
        }

        const result=await Result.findById(resultId).populate("exam","title subject createdBy")
        if(!result){
            return res.status(404).json({
                success:false,
                message:"Result not found"
            })
        }
        if(req.user.role==="STUDENT"){
            if(result.student.toString()!==req.user._id.toString() || !result.isPublished){
                return res.status(404).json({
                    success:false,
                    message:"Result not found"
                })
            }
        }
        if(req.user.role==="INSTRUCTOR"){
            if(result.exam.createdBy.toString()!==req.user._id.toString()){
                return res.status(403).json({
                    success:false,
                    message:"You are not authorized to view this result"
                })
            }
        }
        res.status(200).json({
            success:true,
            message:"Result fetched successfully",
            data:{result}
        })
    }catch(error){
        res.status(500).json({
            success:false,
            message:"Failed to fetch result"
        })
    }
}

const getExamResults=async(req,res)=>{
    try{
        const {examId}=req.params
        if(!mongoose.Types.ObjectId.isValid(examId)){
            return res.status(400).json({
                success:false,
                message:"Invalid examination ID"
            })
        }

        const exam=await Exam.findById(examId)
        if(!exam){
            return res.status(404).json({
                success:false,
                message:"Examination not found"
            })
        }
        if(req.user.role==="INSTRUCTOR" && exam.createdBy.toString()!==req.user._id.toString()){
            return res.status(403).json({
                success:false,
                message:"You are not authorized to view these results"
            })
        }
        const results=await Result.find({exam:examId})
            .populate("student","name email")
            .sort({createdAt:-1})

        res.status(200).json({
            success:true,
            message:"Examination results fetched successfully",
            data:{results}
        })
    }catch(error){
        res.status(500).json({
            success:false,
            message:"Failed to fetch examination results"
        })
    }
}

const publishResult=async(req,res)=>{
    try{
        const {resultId}=req.params
        if(!mongoose.Types.ObjectId.isValid(resultId)){
            return res.status(400).json({
                success:false,
                message:"Invalid result ID"
            })
        }

        const result=await Result.findById(resultId).populate("exam","createdBy")
        if(!result){
            return res.status(404).json({
                success:false,
                message:"Result not found"
            })
        }
        if(req.user.role==="INSTRUCTOR" && result.exam.createdBy.toString()!==req.user._id.toString()){
            return res.status(403).json({
                success:false,
                message:"You are not authorized to publish this result"
            })
        }
        if(result.isPublished){
            return res.status(400).json({
                success:false,
                message:"Result is already published"
            })
        }
        result.isPublished=true
        result.publishedAt=new Date()

        await result.save()

        res.status(200).json({
            success:true,
            message:"Result published successfully",
            data:{result}
        })
    }catch(error){
        res.status(500).json({
            success:false,
            message:"Failed to publish result"
        })
    }
}

module.exports={getMyResults,getResultById,getExamResults,publishResult}
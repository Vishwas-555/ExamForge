const Exam=require("../models/Exam")
const reportQueue=require("../queues/reportQueue")
const {addReportJob}=require("../services/reportQueueService")
const mongoose=require("mongoose")

const requestReport=async(req,res)=>{
    try{
        const {examId}=req.params
        if(!mongoose.Types.ObjectId.isValid(examId)){
            return res.status(400).json({
                success:false,
                message:"Invalid exam ID"
            })
        }

        const exam=await Exam.findById(examId)
        if(!exam){
            return res.status(404).json({
                success:false,
                message:"Exam not found"
            })
        }
        if(req.user.role==="INSTRUCTOR" && exam.createdBy.toString()!==req.user._id.toString()){
            return res.status(403).json({
                success:false,
                message:"You are not authorized to generate this report"
            })
        }

        const job=await addReportJob(examId,req.user._id.toString())
        return res.status(202).json({
            success:true,
            message:"Report generation request accepted",
            jobId:job.id
        })

    }catch(error){
        return res.status(500).json({
            success:false,
            message:"Unable to request report",
            error:error.message
        })
    }
}

const getReportStatus=async(req,res)=>{
    try{
        const {jobId}=req.params
        const job=await reportQueue.getJob(jobId)
        if(!job){
            return res.status(404).json({
                success:false,
                message:"Report job not found"
            })
        }

        const {examId,requestedBy}=job.data
        if(req.user.role!=="ADMIN" && requestedBy!==req.user._id.toString()){
            return res.status(403).json({
                success:false,
                message:"You are not authorized to access this report"
            })
        }

        const state=await job.getState()
        return res.status(200).json({
            success:true,
            jobId:job.id,
            status:state,
            report:state==="completed"?job.returnvalue:null,
            error:state==="failed"?job.failedReason:null
        })

    }catch(error){
        return res.status(500).json({
            success:false,
            message:"Unable to fetch report status",
            error:error.message
        })
    }
}

module.exports={requestReport,getReportStatus}
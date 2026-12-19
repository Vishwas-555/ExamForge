const {Worker}=require("bullmq")
const Redis=require("ioredis")
const mongoose=require("mongoose")
const Exam=require("../models/Exam")
const Result=require("../models/Result")

const connection=new Redis(process.env.REDIS_URL,{
    maxRetriesPerRequest:null
})

const reportWorker=new Worker(
    "report-generation",
    async(job)=>{
        const {examId,requestedBy}=job.data
        if(!mongoose.Types.ObjectId.isValid(examId)){
            throw new Error("Invalid exam ID")
        }
        const exam=await Exam.findById(examId)

        if(!exam){
            throw new Error("Exam not found")
        }

        const results=await Result.find({
            exam:examId,
            isPublished:true
        }).populate("student","name email")

        const report={
            exam:{
                id:exam._id,
                title:exam.title,
                totalMarks:exam.totalMarks
            },
            requestedBy,
            totalStudents:results.length,
            results:results.map(result=>({
                studentName:result.student.name,
                email:result.student.email,
                obtainedMarks:result.obtainedMarks,
                result:result.result
            }))
        }

        return report
    },
    {
        connection
    }
)

reportWorker.on("completed",(job)=>{
    console.log(`Report Job ${job.id} Completed Successfully`)
})

reportWorker.on("failed",(job,error)=>{
    console.log(`Report Job ${job.id} Failed:`,error.message)
})

module.exports=reportWorker
const {Worker}=require("bullmq")
const Redis=require("ioredis")
const mongoose=require("mongoose")
const Attempt=require("../models/Attempt")

const connection=new Redis(process.env.REDIS_URL,{
    maxRetriesPerRequest:null
})

const attemptSubmissionWorker=new Worker(
    "attempt-submission",
    async(job)=>{
        const {attemptId}=job.data

        if(!mongoose.Types.ObjectId.isValid(attemptId)){
            throw new Error("Invalid attempt ID")
        }

        const now=new Date()

        const attempt=await Attempt.findOneAndUpdate(
            {
                _id:attemptId,
                status:{$in:["IN_PROGRESS","EXPIRED"]},
                endTime:{$lte:now}
            },
            {
                $set:{
                    status:"SUBMITTED",
                    submittedAt:now
                }
            },
            {
                returnDocument:"after"
            }
        )

        if(!attempt){
            console.log(`Attempt ${attemptId} is already submitted or not due yet`)
            return
        }

        console.log(`Attempt ${attemptId} Automatically Submitted Successfully`)
    },
    {
        connection
    }
)

attemptSubmissionWorker.on("completed",(job)=>{
    console.log(`Attempt Submission Job ${job.id} Completed Successfully`)
})

attemptSubmissionWorker.on("failed",(job,error)=>{
    console.log(`Attempt Submission Job ${job.id} Failed:`,error.message)
})

module.exports=attemptSubmissionWorker

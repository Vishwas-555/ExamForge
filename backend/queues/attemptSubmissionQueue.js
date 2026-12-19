const {Queue}=require("bullmq")
const Redis=require("ioredis")

const connection=new Redis(process.env.REDIS_URL,{
    maxRetriesPerRequest:null
})

const attemptSubmissionQueue=new Queue("attempt-submission",{
    connection
})

module.exports=attemptSubmissionQueue
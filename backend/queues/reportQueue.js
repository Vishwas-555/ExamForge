const {Queue}=require("bullmq")
const Redis=require("ioredis")

const connection=new Redis(process.env.REDIS_URL,{
    maxRetriesPerRequest:null
})

const reportQueue=new Queue("report-generation",{
    connection
})

module.exports=reportQueue
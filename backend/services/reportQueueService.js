const reportQueue=require("../queues/reportQueue")

const addReportJob=async(examId,requestedBy)=>{
    const job=await reportQueue.add(
        "generate-exam-report",
        {
            examId,
            requestedBy
        },
        {
            attempts:3,
            backoff:{
                type:"exponential",
                delay:2000
            },
            removeOnComplete:{
                age:86400,
                count:1000
            },
            removeOnFail:{
                age:604800
            }
        }
    )
    return job
}

module.exports={addReportJob}
require("dotenv").config()

const dns=require("node:dns")
dns.setServers(["1.1.1.1","8.8.8.8"])

const mongoose=require("mongoose")

mongoose.connect(process.env.MONGO_URI)
.then(()=>{
    console.log("Worker MongoDB Connected Successfully")

    require("./workers/reportWorker")

    console.log("Report Worker Started Successfully")
    require("./workers/attemptSubmissionWorker")
    console.log("Attempt Submission Worker Started Successfully")
})
.catch((error)=>{
    console.log("Worker MongoDB Connection Failed:",error.message)
})
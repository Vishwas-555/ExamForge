require("dotenv").config()
const dns = require("node:dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);

const redis=require("./config/redis")

const express = require("express")
const cors = require("cors")
const mongoose = require("mongoose")

const app = express()

app.use(cors())
app.use(express.json())

const authRoutes= require("./routes/authRoutes")
const testRoutes = require("./routes/testRoutes")
const reportRoutes=require("./routes/reportRoutes")
const userRoutes=require("./routes/userRoutes")
const subjectRoutes=require("./routes/subjectRoutes")
const questionRoutes=require("./routes/questionRoutes")
const examRoutes=require("./routes/examRoutes")
const attemptRoutes=require("./routes/attemptRoutes")
const answerRoutes=require("./routes/answerRoutes")
const evaluationRoutes=require("./routes/evaluationRoutes")
const resultRoutes=require("./routes/resultRoutes")
const rateLimit=require("./middleware/rateLimitMiddleware")

app.use("/api/v1",rateLimit)
app.use("/api/v1/auth",authRoutes)
app.use("/api/v1/reports",reportRoutes)
app.use("/api/v1/test",testRoutes)
app.use("/api/v1/users",userRoutes)
app.use("/api/v1/subjects",subjectRoutes)
app.use("/api/v1/questions",questionRoutes)
app.use("/api/v1/exams",examRoutes)
app.use("/api/v1",attemptRoutes)
app.use("/api/v1",answerRoutes)
app.use("/api/v1",evaluationRoutes)
app.use("/api/v1/results",resultRoutes)


mongoose.connect(process.env.MONGO_URI)
.then(()=>{
    console.log("MongoDB Connected Successfully")

    const PORT = process.env.PORT || 5000

    app.listen(PORT,()=>{
        console.log(`Server running on port ${PORT}`)
    })
})
.catch((error)=>{
    console.log("MongoDB Connection Failed:",error.message)
})

app.get("/",(req,res)=>{
    res.send("ExamForge Backend is Running")
})
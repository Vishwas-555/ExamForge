const mongoose=require("mongoose")
const Attempt=require("../models/Attempt")
const Exam=require("../models/Exam")
const attemptSubmissionQueue=require("../queues/attemptSubmissionQueue")

const startAttempt=async(req,res)=>{
    try{
        const {examId}=req.params
        if(!mongoose.Types.ObjectId.isValid(examId)){
            return res.status(400).json({
                success:false,
                message:"Invalid examination ID"
            })
        }
        const exam=await Exam.findOne({
            _id:examId,
            status:"PUBLISHED",
            isActive:true
        }).populate("questions")
        if(!exam){
            return res.status(404).json({
                success:false,
                message:"Examination not found or unavailable"
            })
        }
        const now=new Date()
        if(exam.startTime && now<exam.startTime){
            return res.status(400).json({
                success:false,
                message:"Examination has not started yet"
            })
        }
        if(exam.endTime && now>=exam.endTime){
            return res.status(400).json({
                success:false,
                message:"Examination has ended"
            })
        }

        const existingAttempt=await Attempt.findOne({
            student:req.user._id,
            exam:examId
        })
        if(existingAttempt){
            return res.status(409).json({
                success:false,
                message:"You have already attempted this examination"
            })
        }
        const questionSnapshots=exam.questions.map((question,index)=>({
            questionId:question._id,
            questionText:question.questionText,
            type:question.type,
            options:question.options,
            correctAnswers:question.correctAnswers,
            marks:question.marks,
            negativeMarks:question.negativeMarks,
            order:index+1
        }))

        const startTime=new Date()
        const durationEndTime=new Date(startTime.getTime()+exam.duration*60*1000)

        const endTime=exam.endTime && exam.endTime<durationEndTime
            ? exam.endTime
            : durationEndTime

        const attempt=await Attempt.create({
            student:req.user._id,
            exam:exam._id,
            questions:questionSnapshots,
            duration:exam.duration,
            totalMarks:exam.totalMarks,
            negativeMarking:exam.negativeMarking,
            startTime,
            endTime
        })
        await attemptSubmissionQueue.add(
        "auto-submit-attempt",
        {
            attemptId:attempt._id.toString()
        },
        {
            delay:Math.max(0,endTime.getTime()-Date.now()),
            jobId:`attempt-${attempt._id}`
        }
    )
        const attemptData=attempt.toObject()
        attemptData.questions=attemptData.questions.map(({correctAnswers,...question})=>question)


        return res.status(201).json({
            success:true,
            message:"Examination attempt started successfully",
            data:{
                attempt:attemptData
            }
        })
    }catch(error){
        if(error.code===11000){
            return res.status(409).json({
                success:false,
                message:"You have already attempted this examination"
            })
        }

        return res.status(500).json({
            success:false,
            message:"Failed to start examination",
            error:error.message
        })
    }
}

const getAttempt=async(req,res)=>{
    try{
        const {attemptId}=req.params
        if(!mongoose.Types.ObjectId.isValid(attemptId)){
            return res.status(400).json({
                success:false,
                message:"Invalid attempt ID"
            })
        }
        const attempt=await Attempt.findOne({
            _id:attemptId,
            student:req.user._id
        })
        if(!attempt){
            return res.status(404).json({
                success:false,
                message:"Examination attempt not found"
            })
        }

        const now=new Date()
        if(attempt.status==="IN_PROGRESS" && now>=attempt.endTime){
            attempt.status="EXPIRED"
            await attempt.save()
        }
        const remainingTime=attempt.status==="IN_PROGRESS"
            ? Math.max(0,Math.ceil((attempt.endTime-now)/1000))
            : 0

        const attemptData=attempt.toObject()
        attemptData.questions=attemptData.questions.map(({correctAnswers,...question})=>question)
        return res.status(200).json({
            success:true,
            message:"Examination attempt fetched successfully",
            data:{
                attempt:attemptData,
                remainingTime
            }
        })
    }catch(error){
        return res.status(500).json({
            success:false,
            message:"Failed to fetch examination attempt",
            error:error.message
        })
    }
}


const submitAttempt=async(req,res)=>{
    try{
        const {attemptId}=req.params
        if(!mongoose.Types.ObjectId.isValid(attemptId)){
            return res.status(400).json({
                success:false,
                message:"Invalid attempt ID"
            })
        }
        const attempt=await Attempt.findOne({
            _id:attemptId,
            student:req.user._id
        })
        if(!attempt){
            return res.status(404).json({
                success:false,
                message:"Examination attempt not found"
            })
        }
        if(attempt.status==="SUBMITTED"){
            return res.status(200).json({
                success:true,
                message:"Examination has already been submitted",
                data:{
                    attempt
                }
            })
        }
        
        if(attempt.status!=="IN_PROGRESS" && attempt.status!=="EXPIRED"){
            return res.status(400).json({
                success:false,
                message:"This examination attempt is no longer active"
            })
        }
        const now=new Date()

        attempt.status="SUBMITTED"
        attempt.submittedAt=now
        await attempt.save()

        const attemptData=attempt.toObject()
        attemptData.questions=attemptData.questions.map(({correctAnswers,...question})=>question)
        return res.status(200).json({
            success:true,
            message:"Examination submitted successfully",
            data:{
                attempt:attemptData
            }
        })
    }catch(error){
        return res.status(500).json({
            success:false,
            message:"Failed to submit examination",
            error:error.message
        })
    }
}

const getMyAttempts=async(req,res)=>{
    try{
        const attempts=await Attempt.find({
            student:req.user._id
        })
        .select("-questions")
        .populate({
        path:"exam",
        select:"title subject",
        populate:{
            path:"subject",
            select:"name"
        }
    })
        .sort({createdAt:-1})

        return res.status(200).json({
            success:true,
            message:"Your examination attempts fetched successfully",
            data:{
                attempts
            }
        })
    }catch(error){
        return res.status(500).json({
            success:false,
            message:"Failed to fetch your examination attempts",
            error:error.message
        })
    }
}

const getSubmittedAttempts = async(req,res) => {
    try {
        const attempts = await Attempt.find({
            status:"SUBMITTED"
        })
        .populate({
            path:"exam",
            select:"title subject createdBy",
            populate:{
                path:"subject",
                select:"name"
            }
        })
        .populate("student","name email")
        .sort({submittedAt:-1})

        const filteredAttempts = req.user.role === "INSTRUCTOR"
            ? attempts.filter(attempt =>
                attempt.exam &&
                attempt.exam.createdBy.toString() === req.user._id.toString()
            )
            : attempts.filter(attempt => attempt.exam)

        return res.status(200).json({
            success:true,
            message:"Submitted examination attempts fetched successfully",
            data:{
                attempts:filteredAttempts
            }
        })
    } catch(error) {
        return res.status(500).json({
            success:false,
            message:"Failed to fetch submitted attempts",
            error:error.message
        })
    }
}

module.exports={startAttempt,getAttempt,submitAttempt,getMyAttempts,getSubmittedAttempts}
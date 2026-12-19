const mongoose=require("mongoose")
const Attempt=require("../models/Attempt")
const {evaluateObjectiveAnswers,updateOverallEvaluation}=require("../services/evaluationService")
const {createOrUpdateResult}=require("../services/resultService")

const evaluateObjectiveAttempt=async(req,res)=>{
    try{
        const {attemptId}=req.params
        if(!mongoose.Types.ObjectId.isValid(attemptId)){
            return res.status(400).json({
                success:false,
                message:"Invalid attempt ID"
            })
        }

        const attempt=await Attempt.findById(attemptId).populate("exam")
        if(!attempt){
            return res.status(404).json({
                success:false,
                message:"Examination attempt not found"
            })
        }

        if(req.user.role==="INSTRUCTOR" &&
            attempt.exam.createdBy.toString()!==req.user._id.toString()){
            return res.status(403).json({
                success:false,
                message:"Access denied: You do not own this examination"
            })
        }
        if(attempt.status!=="SUBMITTED"){
            return res.status(400).json({
                success:false,
                message:"Only submitted examinations can be evaluated"
            })
        }

        const alreadyEvaluated=attempt.answers.some(answer=>{
            const question=attempt.questions.find(
                item=>item.questionId.toString()===answer.questionId.toString()
            )

            return question &&
                question.type!=="DESCRIPTIVE" &&
                answer.evaluationStatus==="EVALUATED"
        })

        if(alreadyEvaluated){
            return res.status(400).json({
                success:false,
                message:"Objective answers have already been evaluated"
            })
        }

        await evaluateObjectiveAnswers(attempt)
        await updateOverallEvaluation(attempt)
        await createOrUpdateResult(attempt)
        return res.status(200).json({
            success:true,
            message:"Objective answers evaluated successfully",
            data:{
                attempt
            }
        })
    }catch(error){
        return res.status(500).json({
            success:false,
            message:"Failed to evaluate objective answers",
            error:error.message
        })
    }
}


const evaluateDescriptiveAnswer=async(req,res)=>{
    try{
        const {attemptId,questionId}=req.params
        const {awardedMarks}=req.body

        if(!mongoose.Types.ObjectId.isValid(attemptId) ||
            !mongoose.Types.ObjectId.isValid(questionId)){
            return res.status(400).json({
                success:false,
                message:"Invalid attempt or question ID"
            })
        }
        if(typeof awardedMarks!=="number" ||
            !Number.isFinite(awardedMarks)){
            return res.status(400).json({
                success:false,
                message:"Awarded marks must be a valid number"
            })
        }

        const attempt=await Attempt.findById(attemptId).populate("exam")
        if(!attempt){
            return res.status(404).json({
                success:false,
                message:"Examination attempt not found"
            })
        }
        if(req.user.role==="INSTRUCTOR" &&
            attempt.exam.createdBy.toString()!==req.user._id.toString()){
            return res.status(403).json({
                success:false,
                message:"Access denied: You do not own this examination"
            })
        }
        if(attempt.status!=="SUBMITTED"){
            return res.status(400).json({
                success:false,
                message:"Only submitted examinations can be evaluated"
            })
        }

        const question=attempt.questions.find(
            item=>item.questionId.toString()===questionId
        )
        if(!question){
            return res.status(404).json({
                success:false,
                message:"Question not found in this examination"
            })
        }
        if(question.type!=="DESCRIPTIVE"){
            return res.status(400).json({
                success:false,
                message:"Only descriptive questions can be manually evaluated"
            })
        }
        if(awardedMarks<0 || awardedMarks>question.marks){
            return res.status(400).json({
                success:false,
                message:`Awarded marks must be between 0 and ${question.marks}`
            })
        }

        let savedAnswer=attempt.answers.find(
            item=>item.questionId.toString()===questionId
        )
        if(!savedAnswer){
            attempt.answers.push({
                questionId:question.questionId,
                answer:null,
                isMarkedForReview:false,
                answeredAt:null
            })
            savedAnswer=attempt.answers[attempt.answers.length-1]
        }
        if(savedAnswer.evaluationStatus==="EVALUATED"){
            return res.status(400).json({
                success:false,
                message:"This answer has already been evaluated"
            })
        }
        savedAnswer.evaluationStatus="EVALUATED"
        savedAnswer.isCorrect=null
        savedAnswer.awardedMarks=awardedMarks
        savedAnswer.evaluatedBy=req.user._id
        savedAnswer.evaluatedAt=new Date()

        await attempt.save()
        await updateOverallEvaluation(attempt)
        await createOrUpdateResult(attempt)
        return res.status(200).json({
            success:true,
            message:"Descriptive answer evaluated successfully",
            data:{
                answer:savedAnswer
            }
        })

    }catch(error){
        return res.status(500).json({
            success:false,
            message:"Failed to evaluate descriptive answer",
            error:error.message
        })
    }
}

module.exports={evaluateObjectiveAttempt,evaluateDescriptiveAnswer}
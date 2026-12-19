const mongoose=require("mongoose")
const Attempt=require("../models/Attempt")

const saveAnswer=async(req,res)=>{
    try{
        const {attemptId,questionId}=req.params
        const {answer,isMarkedForReview}=req.body
        if(!mongoose.Types.ObjectId.isValid(attemptId) || !mongoose.Types.ObjectId.isValid(questionId)){
            return res.status(400).json({
                success:false,
                message:"Invalid attempt ID or question ID"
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
        if(attempt.status!=="IN_PROGRESS"){
            return res.status(400).json({
                success:false,
                message:"This examination attempt is no longer active"
            })
        }
        if(new Date()>=attempt.endTime){
            attempt.status="EXPIRED"
            await attempt.save()
            return res.status(400).json({
                success:false,
                message:"Examination time has expired"
            })
        }
        const question=attempt.questions.find(
            question=>question.questionId.toString()===questionId
        )
        if(!question){
            return res.status(404).json({
                success:false,
                message:"Question not found in this examination"
            })
        }
        if(answer===undefined && isMarkedForReview===undefined){
            return res.status(400).json({
                success:false,
                message:"Answer or review status is required"
            })
        }
        if(isMarkedForReview!==undefined && typeof isMarkedForReview!=="boolean"){
            return res.status(400).json({
                success:false,
                message:"Review status must be a boolean"
            })
        }
        if(answer!==undefined){
            if(question.type==="MCQ"){
                if(typeof answer!=="string" || !question.options.includes(answer)){
                    return res.status(400).json({
                        success:false,
                        message:"Invalid MCQ answer"
                    })
                }
            }
            if(question.type==="MULTI_SELECT"){
                if(!Array.isArray(answer) || answer.some(option=>typeof option!=="string" || !question.options.includes(option)) || new Set(answer).size!==answer.length){
                    return res.status(400).json({
                        success:false,
                        message:"Invalid multiple-select answer"
                    })
                }
            }
            if(question.type==="TRUE_FALSE"){
                if(answer!=="true" && answer!=="false"){
                    return res.status(400).json({
                        success:false,
                        message:"Answer must be true or false"
                    })
                }
            }
            if(question.type==="DESCRIPTIVE"){
                if(typeof answer!=="string"){
                    return res.status(400).json({
                        success:false,
                        message:"Descriptive answer must be text"
                    })
                }
            }
        }
        let savedAnswer=attempt.answers.find(
            item=>item.questionId.toString()===questionId
        )
        if(!savedAnswer){
            attempt.answers.push({
                questionId,
                answer:null,
                isMarkedForReview:false,
                answeredAt:null
            })

            savedAnswer=attempt.answers[attempt.answers.length-1]
        }
        if(answer!==undefined){
            savedAnswer.answer=answer
            savedAnswer.answeredAt=new Date()
        }
        if(isMarkedForReview!==undefined){
            savedAnswer.isMarkedForReview=isMarkedForReview
        }
        await attempt.save()
        return res.status(200).json({
            success:true,
            message:"Answer saved successfully",
            data:{
                answer:savedAnswer
            }
        })
    }catch(error){
        return res.status(500).json({
            success:false,
            message:"Failed to save answer",
            error:error.message
        })
    }
}

module.exports={saveAnswer}
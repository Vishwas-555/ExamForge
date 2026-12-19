const evaluateObjectiveAnswers=async(attempt)=>{
    if(attempt.status!=="SUBMITTED"){
        throw new Error("Only submitted examinations can be evaluated")
    }
    for(const question of attempt.questions){
        if(question.type==="DESCRIPTIVE"){
            continue
        }
        let savedAnswer=attempt.answers.find(
            item=>item.questionId.toString()===question.questionId.toString()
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
        const studentAnswer=savedAnswer.answer
        const isUnanswered=
            studentAnswer===null ||
            studentAnswer===undefined ||
            studentAnswer==="" ||
            (Array.isArray(studentAnswer) && studentAnswer.length===0)

        let isCorrect=null
        let awardedMarks=0

        if(!isUnanswered){
            if(question.type==="MCQ"){
                isCorrect=
                    typeof studentAnswer==="string" &&
                    question.correctAnswers.length===1 &&
                    studentAnswer===question.correctAnswers[0]
            }
            else if(question.type==="TRUE_FALSE"){
                isCorrect=
                    typeof studentAnswer==="string" &&
                    question.correctAnswers.length===1 &&
                    studentAnswer.toLowerCase()===question.correctAnswers[0].toLowerCase()
            }
            else if(question.type==="MULTI_SELECT"){
                if(Array.isArray(studentAnswer)){
                    const correctAnswers=[...question.correctAnswers].sort()
                    const selectedAnswers=[...studentAnswer].sort()

                    isCorrect=
                        correctAnswers.length===selectedAnswers.length &&
                        correctAnswers.every(
                            (answer,index)=>answer===selectedAnswers[index]
                        )
                }else{
                    isCorrect=false
                }
            }
            if(isCorrect){
                awardedMarks=question.marks
            }else if(attempt.negativeMarking){
                awardedMarks=-question.negativeMarks
            }
        }
        savedAnswer.evaluationStatus="EVALUATED"
        savedAnswer.isCorrect=isCorrect
        savedAnswer.awardedMarks=awardedMarks
        savedAnswer.evaluatedBy=null
        savedAnswer.evaluatedAt=new Date()
    }
    await attempt.save()
    return attempt
}

const updateOverallEvaluation=async(attempt)=>{
    let evaluatedCount=0
    for(const question of attempt.questions){
        const savedAnswer=attempt.answers.find(
            item=>item.questionId.toString()===question.questionId.toString()
        )
        if(savedAnswer && savedAnswer.evaluationStatus==="EVALUATED"){
            evaluatedCount++
        }
    }

    if(evaluatedCount===0){
        attempt.evaluationStatus="PENDING"
        attempt.obtainedMarks=null
        attempt.result=null
    }
    else if(evaluatedCount<attempt.questions.length){
        attempt.evaluationStatus="PARTIALLY_EVALUATED"
        attempt.obtainedMarks=null
        attempt.result=null
    }
    else{
        const rawObtainedMarks=attempt.questions.reduce((total,question)=>{
            const savedAnswer=attempt.answers.find(
                item=>item.questionId.toString()===question.questionId.toString()
            )
            return total+(savedAnswer.awardedMarks || 0)
        },0)
        const obtainedMarks=Math.max(0,rawObtainedMarks)
        attempt.evaluationStatus="EVALUATED"
        attempt.obtainedMarks=obtainedMarks
        attempt.result=obtainedMarks>=attempt.exam.passingMarks ? "PASS" : "FAIL"
    }

    await attempt.save()
    return attempt
}

module.exports={evaluateObjectiveAnswers,updateOverallEvaluation}
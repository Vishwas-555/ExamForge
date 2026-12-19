const Result=require("../models/Result")

const createOrUpdateResult=async(attempt)=>{
    if(attempt.evaluationStatus!=="EVALUATED"){
        return null
    }
    const result=await Result.findOneAndUpdate(
        {attempt:attempt._id},
        {
            $set:{
                student:attempt.student,
                exam:attempt.exam._id,
                obtainedMarks:attempt.obtainedMarks,
                totalMarks:attempt.totalMarks,
                passingMarks:attempt.exam.passingMarks,
                result:attempt.result
            }
        },
        {
            new:true,
            upsert:true,
            runValidators:true,
            setDefaultsOnInsert:true
        }
    )
    return result
}

module.exports={createOrUpdateResult}
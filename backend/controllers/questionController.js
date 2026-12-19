const Question=require("../models/Question")
const Subject=require("../models/Subject")
const {clearAvailableExamCache}=require("../services/examCache")
const mongoose=require("mongoose")

const validateQuestionData=(type,options,correctAnswers)=>{
    if(!Array.isArray(options) || !Array.isArray(correctAnswers)){
        return "Options and correct answers must be arrays"
    }
    if(new Set(options).size!==options.length){
        return "Options cannot contain duplicates"
    }
    if(new Set(correctAnswers).size!==correctAnswers.length){
        return "Correct answers cannot contain duplicates"
    }
    if(type==="MCQ"){
        if(options.length<2 || correctAnswers.length!==1 || !options.includes(correctAnswers[0])){
            return "MCQ requires at least two options and exactly one correct answer"
        }
    }
    if(type==="MULTI_SELECT"){
        if(options.length<2 || correctAnswers.length<1 || !correctAnswers.every(answer=>options.includes(answer))){
            return "Multiple-select questions require at least two options and valid correct answers"
        }
    }
    if(type==="TRUE_FALSE"){
        if(options.length!==2 || !options.includes("True") || !options.includes("False") || correctAnswers.length!==1 || !["True","False"].includes(correctAnswers[0])){
            return "True/False questions must have True and False options with one correct answer"
        }
    }
    if(type==="DESCRIPTIVE"){
        if(options.length!==0 || correctAnswers.length!==0){
            return "Descriptive questions cannot have options or correct answers"
        }
    }
    return null
}

const createQuestion=async(req,res)=>{
    try{
        const {
            questionText,
            type,
            options=[],
            correctAnswers=[],
            difficulty,
            marks,
            negativeMarks,
            subject
        }=req.body

        if(!questionText || typeof questionText!=="string" || !questionText.trim()){
            return res.status(400).json({
                success:false,
                message:"Please provide a valid question"
            })
        }
        const validTypes=["MCQ","MULTI_SELECT","TRUE_FALSE","DESCRIPTIVE"]
        if(!validTypes.includes(type)){
            return res.status(400).json({
                success:false,
                message:"Invalid question type"
            })
        }
        if(typeof marks!=="number" || marks<=0){
            return res.status(400).json({
                success:false,
                message:"Marks must be greater than zero"
            })
        }

        if(negativeMarks!==undefined && (typeof negativeMarks!=="number" || negativeMarks<0)){
            return res.status(400).json({
                success:false,
                message:"Negative marks cannot be less than zero"
            })
        }
        if(difficulty!==undefined && !["EASY","MEDIUM","HARD"].includes(difficulty)){
            return res.status(400).json({
                success:false,
                message:"Invalid difficulty"
            })
        }
        if(negativeMarks!==undefined && negativeMarks>marks){
            return res.status(400).json({
                success:false,
                message:"Negative marks cannot exceed question marks"
            })
        }
        if(!mongoose.isValidObjectId(subject)){
            return res.status(400).json({
                success:false,
                message:"Invalid subject ID"
            })
        }
        
        const activeSubject=await Subject.findOne({
            _id:subject,
            isActive:true
        })
        if(!activeSubject){
            return res.status(404).json({
                success:false,
                message:"Active subject not found"
            })
        }
        const validationError=validateQuestionData(type,options,correctAnswers)

        if(validationError){
            return res.status(400).json({
                success:false,
                message:validationError
            })
        }
        const question=await Question.create({
            questionText:questionText.trim(),
            type,
            options,
            correctAnswers,
            difficulty,
            marks,
            negativeMarks,
            subject,
            createdBy:req.user._id
        })
        res.status(201).json({
            success:true,
            message:"Question created successfully",
            question
        })

    }catch(error){
        console.error("Create Question Error:",error)
        res.status(500).json({
            success:false,
            message:"Failed to create question"
        })
    }
}

const getAllQuestions=async(req,res)=>{
    try{
        const {subject,type,difficulty,search}=req.query
        const filter={isActive:true}
        if(req.user.role!=="ADMIN"){
            filter.createdBy=req.user._id
        }
        if(subject){
            if(!mongoose.isValidObjectId(subject)){
                return res.status(400).json({
                    success:false,
                    message:"Invalid subject ID"
                })
            }
            filter.subject=subject
        }
        if(type){
            filter.type=type
        }
        if(difficulty){
            filter.difficulty=difficulty
        }
        if(search){
            filter.questionText={$regex:search,$options:"i"}
        }
        const questions=await Question.find(filter)
            .populate("subject","name")
            .populate("createdBy","name email")
            .sort({createdAt:-1})

        res.status(200).json({
            success:true,
            message:"Questions fetched successfully",
            questions
        })
    }catch(error){
        console.error("Get Questions Error:",error)
        res.status(500).json({
            success:false,
            message:"Failed to fetch questions"
        })
    }
}

const updateQuestion=async(req,res)=>{
    try{
        const {questionId}=req.params
        if(!mongoose.isValidObjectId(questionId)){
            return res.status(400).json({
                success:false,
                message:"Invalid question ID"
            })
        }

        const question=await Question.findById(questionId)
        if(!question){
            return res.status(404).json({
                success:false,
                message:"Question not found"
            })
        }
        if(req.user.role!=="ADMIN" && question.createdBy.toString()!==req.user._id.toString()){
            return res.status(403).json({
                success:false,
                message:"You are not allowed to update this question"
            })
        }
        const {
            questionText,
            type,
            options,
            correctAnswers,
            difficulty,
            marks,
            negativeMarks,
            subject
        }=req.body

        if(questionText!==undefined){
            if(typeof questionText!=="string" || !questionText.trim()){
                return res.status(400).json({
                    success:false,
                    message:"Please provide a valid question"
                })
            }
            question.questionText=questionText.trim()
        }
        if(type!==undefined){
            if(!["MCQ","MULTI_SELECT","TRUE_FALSE","DESCRIPTIVE"].includes(type)){
                return res.status(400).json({
                    success:false,
                    message:"Invalid question type"
                })
            }
            question.type=type
        }
        if(options!==undefined){
            if(!Array.isArray(options)){
                return res.status(400).json({
                    success:false,
                    message:"Options must be an array"
                })
            }
            question.options=options
        }
        if(correctAnswers!==undefined){
            if(!Array.isArray(correctAnswers)){
                return res.status(400).json({
                    success:false,
                    message:"Correct answers must be an array"
                })
            }
            question.correctAnswers=correctAnswers
        }
        if(difficulty!==undefined){
            if(!["EASY","MEDIUM","HARD"].includes(difficulty)){
                return res.status(400).json({
                    success:false,
                    message:"Invalid difficulty"
                })
            }
            question.difficulty=difficulty
        }
        if(marks!==undefined){
            if(typeof marks!=="number" || marks<=0){
                return res.status(400).json({
                    success:false,
                    message:"Marks must be greater than zero"
                })
            }
            question.marks=marks
        }
        if(negativeMarks!==undefined){
            if(typeof negativeMarks!=="number" || negativeMarks<0){
                return res.status(400).json({
                    success:false,
                    message:"Negative marks cannot be less than zero"
                })
            }
            question.negativeMarks=negativeMarks
        }
        if(question.negativeMarks>question.marks){
            return res.status(400).json({
                success:false,
                message:"Negative marks cannot exceed question marks"
            })
        }
        if(subject!==undefined){
            if(!mongoose.isValidObjectId(subject)){
                return res.status(400).json({
                    success:false,
                    message:"Invalid subject ID"
                })
            }
            const activeSubject=await Subject.findOne({
                _id:subject,
                isActive:true
            })
            if(!activeSubject){
                return res.status(404).json({
                    success:false,
                    message:"Active subject not found"
                })
            }
            question.subject=subject
        }

        const validationError=validateQuestionData(
            question.type,
            question.options,
            question.correctAnswers
        )

        if(validationError){
            return res.status(400).json({
                success:false,
                message:validationError
            })
        }
        await question.save()
        await clearAvailableExamCache()
        res.status(200).json({
            success:true,
            message:"Question updated successfully",
            question
        })
    }catch(error){
        console.error("Update Question Error:",error)
        res.status(500).json({
            success:false,
            message:"Failed to update question"
        })
    }
}
const deleteQuestion=async(req,res)=>{
    try{
        const {questionId}=req.params
        if(!mongoose.isValidObjectId(questionId)){
            return res.status(400).json({
                success:false,
                message:"Invalid question ID"
            })
        }
        const question=await Question.findById(questionId)
        if(!question){
            return res.status(404).json({
                success:false,
                message:"Question not found"
            })
        }
        if(req.user.role!=="ADMIN" && question.createdBy.toString()!==req.user._id.toString()){
            return res.status(403).json({
                success:false,
                message:"You are not allowed to delete this question"
            })
        }
        question.isActive=false
        await question.save()
        await clearAvailableExamCache()
        res.status(200).json({
            success:true,
            message:"Question deactivated successfully"
        })
    }catch(error){
        console.error("Delete Question Error:",error)
        res.status(500).json({
            success:false,
            message:"Failed to deactivate question"
        })
    }
}

module.exports={createQuestion,getAllQuestions,updateQuestion,deleteQuestion}
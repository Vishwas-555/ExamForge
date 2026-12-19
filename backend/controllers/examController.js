const Exam=require("../models/Exam")
const Question=require("../models/Question")
const Subject=require("../models/Subject")
const {getCachedExams,cacheAvailableExams,clearAvailableExamCache}=require("../services/examCache")
const mongoose=require("mongoose")

const createExam=async(req,res)=>{
    try{
        const {
            title,
            description,
            instructions,
            subject,
            questions,
            duration,
            passingMarks,
            negativeMarking,
            randomizeQuestions,
            randomizeOptions,
            startTime,
            endTime
        }=req.body

        if(typeof title!=="string" || !title.trim()){
            return res.status(400).json({
                success:false,
                message:"Please provide a valid examination title"
            })
        }
        if(!mongoose.isValidObjectId(subject)){
            return res.status(400).json({
                success:false,
                message:"Please provide a valid subject"
            })
        }
        if(!Array.isArray(questions) || questions.length===0){
            return res.status(400).json({
                success:false,
                message:"Please select at least one question"
            })
        }
        if(questions.some(id=>!mongoose.isValidObjectId(id))){
            return res.status(400).json({
                success:false,
                message:"One or more question IDs are invalid"
            })
        }
        if(new Set(questions.map(id=>id.toString())).size!==questions.length){
            return res.status(400).json({
                success:false,
                message:"Duplicate questions are not allowed"
            })
        }
        if(typeof duration!=="number" || duration<1){
            return res.status(400).json({
                success:false,
                message:"Duration must be at least 1 minute"
            })
        }
        if(typeof passingMarks!=="number" || passingMarks<0){
            return res.status(400).json({
                success:false,
                message:"Please provide valid passing marks"
            })
        }
        if(negativeMarking!==undefined && typeof negativeMarking!=="boolean"){
            return res.status(400).json({
                success:false,
                message:"Negative marking must be true or false"
            })
        }
        if(randomizeQuestions!==undefined && typeof randomizeQuestions!=="boolean"){
            return res.status(400).json({
                success:false,
                message:"Randomize questions must be true or false"
            })
        }
        if(randomizeOptions!==undefined && typeof randomizeOptions!=="boolean"){
            return res.status(400).json({
                success:false,
                message:"Randomize options must be true or false"
            })
        }
        const selectedSubject=await Subject.findOne({
            _id:subject,
            isActive:true
        })
        if(!selectedSubject){
            return res.status(404).json({
                success:false,
                message:"Subject not found or inactive"
            })
        }
        const questionFilter={
            _id:{$in:questions},
            subject:subject,
            isActive:true
        }
        if(req.user.role!=="ADMIN"){
            questionFilter.createdBy=req.user._id
        }
        const selectedQuestions=await Question.find(questionFilter)
        if(selectedQuestions.length!==questions.length){
            return res.status(400).json({
                success:false,
                message:"Some questions are invalid, inactive, or not accessible"
            })
        }
        const totalMarks=selectedQuestions.reduce((total,question)=>{
            return total+question.marks
        },0)
        if(passingMarks>totalMarks){
            return res.status(400).json({
                success:false,
                message:"Passing marks cannot exceed total marks"
            })
        }
        let examStartTime=null
        let examEndTime=null

        if(startTime!==undefined && startTime!==null){
            examStartTime=new Date(startTime)

            if(isNaN(examStartTime.getTime())){
                return res.status(400).json({
                    success:false,
                    message:"Invalid examination start time"
                })
            }
        }
        if(endTime!==undefined && endTime!==null){
            examEndTime=new Date(endTime)
            if(isNaN(examEndTime.getTime())){
                return res.status(400).json({
                    success:false,
                    message:"Invalid examination end time"
                })
            }
        }
        if(examStartTime && examEndTime && examStartTime>=examEndTime){
            return res.status(400).json({
                success:false,
                message:"End time must be after start time"
            })
        }

        const exam=await Exam.create({
            title:title.trim(),
            description,
            instructions,
            subject,
            questions,
            duration,
            totalMarks,
            passingMarks,
            negativeMarking,
            randomizeQuestions,
            randomizeOptions,
            startTime:examStartTime,
            endTime:examEndTime,
            createdBy:req.user._id
        })
        res.status(201).json({
            success:true,
            message:"Examination created successfully",
            exam
        })

    }catch(error){
        console.log(error)
        res.status(500).json({
            success:false,
            message:"Server error while creating examination"
        })
    }
}

const getAllExams=async(req,res)=>{
    try{
        let filter={}

        if(req.user.role!=="ADMIN"){
            filter.createdBy=req.user._id
            filter.isActive=true
        }
        const exams=await Exam.find(filter)
            .populate("subject","name")
            .populate("questions","questionText type marks difficulty")
            .populate("createdBy","name email")
            .sort({createdAt:-1})
        res.status(200).json({
            success:true,
            message:"Examinations fetched successfully",
            exams
        })
    }catch(error){
        console.log(error)
        res.status(500).json({
            success:false,
            message:"Server error while fetching examinations"
        })
    }
}

const getExamById=async(req,res)=>{
    try{
        const {examId}=req.params
        if(!mongoose.isValidObjectId(examId)){
            return res.status(400).json({
                success:false,
                message:"Invalid examination ID"
            })
        }
        const exam=await Exam.findOne({
            _id:examId,
            isActive:true
        })
        .populate("subject","name")
        .populate("questions","questionText type marks difficulty")
        .populate("createdBy","name email")
        if(!exam){
            return res.status(404).json({
                success:false,
                message:"Examination not found"
            })
        }
        if(req.user.role!=="ADMIN" && exam.createdBy._id.toString()!==req.user._id.toString()){
            return res.status(403).json({
                success:false,
                message:"Access denied: You cannot access this examination"
            })
        }
        res.status(200).json({
            success:true,
            message:"Examination fetched successfully",
            exam
        })
    }catch(error){
        console.log(error)
        res.status(500).json({
            success:false,
            message:"Server error while fetching examination"
        })
    }
}


const updateExam=async(req,res)=>{
    try{
        const {examId}=req.params
        if(!mongoose.isValidObjectId(examId)){
            return res.status(400).json({
                success:false,
                message:"Invalid examination ID"
            })
        }
        const exam=await Exam.findOne({
            _id:examId,
            isActive:true
        })
        if(!exam){
            return res.status(404).json({
                success:false,
                message:"Examination not found"
            })
        }
        if(req.user.role!=="ADMIN" && exam.createdBy.toString()!==req.user._id.toString()){
            return res.status(403).json({
                success:false,
                message:"Access denied: You cannot update this examination"
            })
        }
        const {
            title,
            description,
            instructions,
            subject,
            questions,
            duration,
            passingMarks,
            negativeMarking,
            randomizeQuestions,
            randomizeOptions,
            startTime,
            endTime
        }=req.body
        if(title!==undefined){
            if(typeof title!=="string" || !title.trim()){
                return res.status(400).json({
                    success:false,
                    message:"Examination title is required"
                })
            }
            exam.title=title
        }
        if(description!==undefined){
            if(typeof description!=="string"){
                return res.status(400).json({
                    success:false,
                    message:"Description must be a string"
                })
            }
            exam.description=description
        }
        if(instructions!==undefined){
            if(typeof instructions!=="string"){
                return res.status(400).json({
                    success:false,
                    message:"Instructions must be a string"
                })
            }
            exam.instructions=instructions
        }
        if(subject!==undefined){
            if(!mongoose.isValidObjectId(subject)){
                return res.status(400).json({
                    success:false,
                    message:"Invalid subject ID"
                })
            }
            const existingSubject=await Subject.findOne({
                _id:subject,
                isActive:true
            })
            if(!existingSubject){
                return res.status(404).json({
                    success:false,
                    message:"Subject not found or inactive"
                })
            }
            exam.subject=subject
        }
        if(questions!==undefined){
            if(!Array.isArray(questions) || questions.length===0){
                return res.status(400).json({
                    success:false,
                    message:"At least one question is required"
                })
            }
            if(!questions.every(id=>mongoose.isValidObjectId(id))){
                return res.status(400).json({
                    success:false,
                    message:"Invalid question ID"
                })
            }
            if(new Set(questions.map(id=>id.toString())).size!==questions.length){
                return res.status(400).json({
                    success:false,
                    message:"Duplicate questions are not allowed"
                })
            }
        }
        const finalSubject=subject!==undefined ? subject : exam.subject
        const finalQuestions=questions!==undefined ? questions : exam.questions
        if(subject!==undefined || questions!==undefined){
            const questionFilter={
                _id:{$in:finalQuestions},
                subject:finalSubject,
                isActive:true
            }
            if(req.user.role!=="ADMIN"){
                questionFilter.createdBy=req.user._id
            }
            const selectedQuestions=await Question.find(questionFilter)
            if(selectedQuestions.length!==finalQuestions.length){
                return res.status(400).json({
                    success:false,
                    message:"Some questions are invalid, inactive, or unavailable"
                })
            }
            exam.questions=finalQuestions
            exam.totalMarks=selectedQuestions.reduce((total,question)=>{
                return total+question.marks
            },0)
        }
        if(duration!==undefined){
            if(typeof duration!=="number" || duration<1){
                return res.status(400).json({
                    success:false,
                    message:"Duration must be at least 1 minute"
                })
            }
            exam.duration=duration
        }

        if(passingMarks!==undefined){
            if(typeof passingMarks!=="number" || passingMarks<0){
                return res.status(400).json({
                    success:false,
                    message:"Passing marks must be a non-negative number"
                })
            }
            exam.passingMarks=passingMarks
        }
        if(exam.passingMarks>exam.totalMarks){
            return res.status(400).json({
                success:false,
                message:"Passing marks cannot exceed total marks"
            })
        }
        if(negativeMarking!==undefined){
            if(typeof negativeMarking!=="boolean"){
                return res.status(400).json({
                    success:false,
                    message:"Negative marking must be a boolean"
                })
            }
            exam.negativeMarking=negativeMarking
        }
        if(randomizeQuestions!==undefined){
            if(typeof randomizeQuestions!=="boolean"){
                return res.status(400).json({
                    success:false,
                    message:"Randomize questions must be a boolean"
                })
            }
            exam.randomizeQuestions=randomizeQuestions
        }
        if(randomizeOptions!==undefined){
            if(typeof randomizeOptions!=="boolean"){
                return res.status(400).json({
                    success:false,
                    message:"Randomize options must be a boolean"
                })
            }
            exam.randomizeOptions=randomizeOptions
        }
        if(startTime!==undefined){
            exam.startTime=startTime===null ? null : new Date(startTime)

            if(exam.startTime!==null && isNaN(exam.startTime.getTime())){
                return res.status(400).json({
                    success:false,
                    message:"Invalid start time"
                })
            }
        }
        if(endTime!==undefined){
            exam.endTime=endTime===null ? null : new Date(endTime)

            if(exam.endTime!==null && isNaN(exam.endTime.getTime())){
                return res.status(400).json({
                    success:false,
                    message:"Invalid end time"
                })
            }
        }
        if(exam.startTime && exam.endTime && exam.endTime<=exam.startTime){
            return res.status(400).json({
                success:false,
                message:"End time must be after start time"
            })
        }
        await exam.save()
        await clearAvailableExamCache()
        res.status(200).json({
            success:true,
            message:"Examination updated successfully",
            exam
        })
    }catch(error){
        console.log(error)
        res.status(500).json({
            success:false,
            message:"Server error while updating examination"
        })
    }
}

const deactivateExam=async(req,res)=>{
    try{
        const {examId}=req.params
        if(!mongoose.isValidObjectId(examId)){
            return res.status(400).json({
                success:false,
                message:"Invalid examination ID"
            })
        }
        const exam=await Exam.findOne({
            _id:examId,
            isActive:true
        })
        if(!exam){
            return res.status(404).json({
                success:false,
                message:"Examination not found"
            })
        }
        if(req.user.role!=="ADMIN" && exam.createdBy.toString()!==req.user._id.toString()){
            return res.status(403).json({
                success:false,
                message:"Access denied: You cannot deactivate this examination"
            })
        }
        exam.isActive=false

        await exam.save()
        await clearAvailableExamCache()
        res.status(200).json({
            success:true,
            message:"Examination deactivated successfully"
        })

    }catch(error){
        console.log(error)
        res.status(500).json({
            success:false,
            message:"Server error while deactivating examination"
        })
    }
}


const publishExam=async(req,res)=>{
    try{
        const {examId}=req.params
        if(!mongoose.isValidObjectId(examId)){
            return res.status(400).json({
                success:false,
                message:"Invalid examination ID"
            })
        }
        const exam=await Exam.findOne({
            _id:examId,
            isActive:true
        })
        if(!exam){
            return res.status(404).json({
                success:false,
                message:"Examination not found"
            })
        }
        if(req.user.role!=="ADMIN" && exam.createdBy.toString()!==req.user._id.toString()){
            return res.status(403).json({
                success:false,
                message:"Access denied: You cannot publish this examination"
            })
        }
        if(exam.status==="PUBLISHED"){
            return res.status(400).json({
                success:false,
                message:"Examination is already published"
            })
        }
        const subject=await Subject.findOne({
            _id:exam.subject,
            isActive:true
        })
        if(!subject){
            return res.status(400).json({
                success:false,
                message:"Cannot publish examination because its subject is inactive"
            })
        }
        const questions=await Question.find({
            _id:{$in:exam.questions},
            subject:exam.subject,
            isActive:true,
            ...(req.user.role!=="ADMIN" ? {createdBy:req.user._id} : {})
        })
        if(questions.length!==exam.questions.length){
            return res.status(400).json({
                success:false,
                message:"Cannot publish examination because some questions are invalid or inactive"
            })
        }

        exam.status="PUBLISHED"
        await exam.save()
        await clearAvailableExamCache()
        res.status(200).json({
            success:true,
            message:"Examination published successfully",
            exam
        })
    }catch(error){
        console.log(error)
        res.status(500).json({
            success:false,
            message:"Server error while publishing examination"
        })
    }
}


const getAvailableExams=async(req,res)=>{
    try{
        const {subject,search}=req.query

        if(subject!==undefined && !mongoose.isValidObjectId(subject)){
            return res.status(400).json({
                success:false,
                message:"Invalid subject ID"
            })
        }

        const cacheKey=`availableExams:${subject || "all"}:${search ? search.trim().toLowerCase() : "all"}`
        const cachedData=await getCachedExams(cacheKey)

        if(cachedData){
            return res.status(200).json({
                success:true,
                message:"Available examinations fetched successfully",
                count:cachedData.length,
                exams:cachedData
            })
        }
        const activeSubjects=await Subject.find({
            isActive:true
        }).select("_id")
        const activeSubjectIds=activeSubjects.map(subject=>subject._id)
        let filter={
            status:"PUBLISHED",
            isActive:true,
            subject:{$in:activeSubjectIds},
            $and:[
                {
                    $or:[
                        {startTime:null},
                        {startTime:{$lte:new Date()}}
                    ]
                },
                {
                    $or:[
                        {endTime:null},
                        {endTime:{$gte:new Date()}}
                    ]
                }
            ]
        }
        if(subject!==undefined){
            if(!mongoose.isValidObjectId(subject)){
                return res.status(400).json({
                    success:false,
                    message:"Invalid subject ID"
                })
            }

            const existingSubject=activeSubjectIds.some(id=>id.toString()===subject)

            if(!existingSubject){
                return res.status(404).json({
                    success:false,
                    message:"Subject not found or inactive"
                })
            }
            filter.subject=subject
        }
        if(search!==undefined && search.trim()){
            filter.title={$regex:search.trim(),$options:"i"}
        }
        const exams=await Exam.find(filter)
            .select("-createdBy -__v")
            .populate("subject","name")
            .populate("questions","questionText type options difficulty marks negativeMarks")
            .sort({createdAt:-1})

            await cacheAvailableExams(cacheKey,exams)
        res.status(200).json({
            success:true,
            message:"Available examinations fetched successfully",
            count:exams.length,
            exams
        })

    }catch(error){
        console.log(error)
        res.status(500).json({
            success:false,
            message:"Server error while fetching available examinations"
        })
    }
}

module.exports={createExam,getAllExams,getExamById,updateExam,deactivateExam,publishExam,getAvailableExams}
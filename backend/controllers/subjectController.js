const Subject=require("../models/Subject")
const {clearAvailableExamCache}=require("../services/examCache")
const mongoose=require("mongoose")
const createSubject=async(req,res)=>{
    try{
        const {name,description}=req.body
        if(!name || !name.trim()){
            return res.status(400).json({
                success:false,
                message:"Please provide a subject name"
            })
        }
        const existingSubject=await Subject.findOne({
            name:name.trim()
        })
        if(existingSubject){
            return res.status(409).json({
                success:false,
                message:"Subject already exists"
            })
        }
        const subject=await Subject.create({
            name:name.trim(),
            description:description || "",
            createdBy:req.user._id
        })
        res.status(201).json({
            success:true,
            message:"Subject created successfully",
            subject
        })

    }catch(error){
        console.error("Create Subject Error:",error)
        res.status(500).json({
            success:false,
            message:"Failed to create subject"
        })
    }
}

const getAllSubjects=async(req,res)=>{
    try{
        const filter=req.user.role==="ADMIN" ? {} : {isActive:true}
        const subjects=await Subject.find(filter)
            .populate("createdBy","name email")
            .sort({createdAt:-1})
        res.status(200).json({
            success:true,
            message:"Subjects fetched successfully",
            subjects
        })

    }catch(error){
        console.error("Get Subjects Error:",error)
        res.status(500).json({
            success:false,
            message:"Failed to fetch subjects"
        })
    }
}

const updateSubject=async(req,res)=>{
    try{
        const {subjectId}=req.params
        const {name,description}=req.body
        if(!mongoose.isValidObjectId(subjectId)){
            return res.status(400).json({
                success:false,
                message:"Invalid subject ID"
            })
        }
        if(name!==undefined && (typeof name!=="string" || !name.trim())){
            return res.status(400).json({
                success:false,
                message:"Please provide a valid subject name"
            })
        }
        const subject=await Subject.findById(subjectId)
        if(!subject){
            return res.status(404).json({
                success:false,
                message:"Subject not found"
            })
        }
        if(name!==undefined){
            const existingSubject=await Subject.findOne({
                name:name.trim(),
                _id:{$ne:subjectId}
            })
            if(existingSubject){
                return res.status(409).json({
                    success:false,
                    message:"Subject name already exists"
                })
            }

            subject.name=name.trim()
        }
        if(description!==undefined){
            subject.description=description
        }
        await subject.save()
        await clearAvailableExamCache()
        res.status(200).json({
            success:true,
            message:"Subject updated successfully",
            subject
        })

    }catch(error){
        console.error("Update Subject Error:",error)
        res.status(500).json({
            success:false,
            message:"Failed to update subject"
        })
    }
}

const deleteSubject=async(req,res)=>{
    try{
        const {subjectId}=req.params
        if(!mongoose.isValidObjectId(subjectId)){
            return res.status(400).json({
                success:false,
                message:"Invalid subject ID"
            })
        }
        const subject=await Subject.findById(subjectId)
        if(!subject){
            return res.status(404).json({
                success:false,
                message:"Subject not found"
            })
        }
        subject.isActive=false
        await subject.save()
        await clearAvailableExamCache()
        res.status(200).json({
            success:true,
            message:"Subject deactivated successfully"
        })

    }catch(error){
        console.error("Delete Subject Error:",error)
        res.status(500).json({
            success:false,
            message:"Failed to deactivate subject"
        })
    }
}
const updateSubjectStatus=async(req,res)=>{
    try{
        const {subjectId}=req.params
        const {isActive}=req.body

        if(!mongoose.isValidObjectId(subjectId)){
            return res.status(400).json({
                success:false,
                message:"Invalid subject ID"
            })
        }

        if(typeof isActive!=="boolean"){
            return res.status(400).json({
                success:false,
                message:"Please provide a valid subject status"
            })
        }

        const subject=await Subject.findById(subjectId)

        if(!subject){
            return res.status(404).json({
                success:false,
                message:"Subject not found"
            })
        }

        subject.isActive=isActive
        await subject.save()

        await clearAvailableExamCache()

        res.status(200).json({
            success:true,
            message:`Subject ${isActive?"activated":"deactivated"} successfully`,
            subject
        })

    }catch(error){
        console.error("Update Subject Status Error:",error)

        res.status(500).json({
            success:false,
            message:"Failed to update subject status"
        })
    }
}

module.exports={createSubject,getAllSubjects,updateSubject,deleteSubject,updateSubjectStatus}
const express = require("express")
const router = express.Router()

const {protect,authorize}=require("../middleware/authMiddleware")
router.get("/profile",protect,(req,res)=>{
    res.status(200).json({
        success:true,
        message:"Protected route accessed successfully",
        user:{
            id:req.user._id,
            name:req.user.name,
            email:req.user.email,
            role:req.user.role
        }
    })
})

router.get("/student",protect,authorize("STUDENT"),(req,res)=>{
    res.json({success:true,message:"Student access granted"})
})

router.get("/instructor",protect,authorize("INSTRUCTOR"),(req,res)=>{
    res.json({success:true,message:"Instructor access granted"})
})

router.get("/admin",protect,authorize("ADMIN"),(req,res)=>{
    res.json({success:true,message:"Admin access granted"})
})

module.exports=router
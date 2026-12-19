const User=require("../models/User")
const mongoose=require("mongoose")

const getMyProfile=async(req,res)=>{
    try{
        const user=await User.findById(req.user._id)

        res.status(200).json({
            success:true,
            message:"Profile fetched successfully",
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role
            }
        })

    }catch(error){
        console.error("Get Profile Error:",error)

        res.status(500).json({
            success:false,
            message:"Failed to fetch profile"
        })
    }
}

const updateMyProfile=async(req,res)=>{
    try{
        const {name}=req.body

        if(!name || !name.trim()){
            return res.status(400).json({
                success:false,
                message:"Please provide a valid name"
            })
        }

        const user=await User.findByIdAndUpdate(
            req.user._id,
            {name:name.trim()},
            {new:true,runValidators:true}
        )

        res.status(200).json({
            success:true,
            message:"Profile updated successfully",
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role
            }
        })

    }catch(error){
        console.error("Update Profile Error:",error)

        res.status(500).json({
            success:false,
            message:"Failed to update profile"
        })
    }
}

const getAllUsers=async(req,res)=>{
    try{
        const users=await User.find().select("-password").sort({createdAt:-1})
        res.status(200).json({
            success:true,
            message:"Users fetched successfully",
            users
        })
    }catch(error){
        console.error("Get All Users Error:",error)
        res.status(500).json({
            success:false,
            message:"Failed to fetch users"
        })
    }
}

const updateUserStatus=async(req,res)=>{
    try{
        const {userId}=req.params
        const {isActive}=req.body
         if(!mongoose.Types.ObjectId.isValid(userId)){
            return res.status(400).json({
                success:false,
                message:"Invalid user ID"
            })
        }
        if(typeof isActive!=="boolean"){
            return res.status(400).json({
                success:false,
                message:"Please provide a valid account status"
            })
        }
        if(req.user._id.toString()===userId && !isActive){
            return res.status(400).json({
                success:false,
                message:"You cannot deactivate your own account"
            })
        }
        const user=await User.findById(userId)
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }
        user.isActive=isActive
        await user.save()
        res.status(200).json({
            success:true,
            message:`User ${isActive?"activated":"deactivated"} successfully`,
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role,
                isActive:user.isActive
            }
        })

    }catch(error){
        console.error("Update User Status Error:",error)
        res.status(500).json({
            success:false,
            message:"Failed to update user status"
        })
    }
}

const changeUserRole=async(req,res)=>{
    try{
        const {userId}=req.params
        const {role}=req.body
        if(!mongoose.Types.ObjectId.isValid(userId)){
            return res.status(400).json({
                success:false,
                message:"Invalid user ID"
            })
        }
        if(!["STUDENT","INSTRUCTOR"].includes(role)){
            return res.status(400).json({
                success:false,
                message:"Please provide a valid user role"
            })
        }

        if(req.user._id.toString()===userId){
            return res.status(400).json({
                success:false,
                message:"You cannot change your own role"
            })
        }
        const user=await User.findById(userId)
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }
        user.role=role
        await user.save()
        res.status(200).json({
            success:true,
            message:"User role updated successfully",
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role,
                isActive:user.isActive
            }
        })

    }catch(error){
        console.error("Change User Role Error:",error)
        res.status(500).json({
            success:false,
            message:"Failed to update user role"
        })
    }
}

module.exports={getMyProfile,updateMyProfile,getAllUsers,updateUserStatus,changeUserRole}
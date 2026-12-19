const jwt = require("jsonwebtoken")
const User = require("../models/User")

const protect = async(req,res,next)=>{
    const authHeader=req.headers.authorization
    if(!authHeader || !authHeader.startsWith("Bearer ")){
        return res.status(401).json({
            success:false,
            message:"Not authorized, no token provided"
        })
    }

    const token=authHeader.split(" ")[1]
        try{
        const decoded=jwt.verify(token,process.env.JWT_SECRET)
        const user=await User.findById(decoded.userId)
        if(!user || !user.isActive){
            return res.status(401).json({
                success:false,
                message:"User not found or account deactivated"
            })
        }
        req.user=user
        next()
    }catch(error){
        return res.status(401).json({
            success:false,
            message:"Not authorized, invalid token"
        })
    }
}

const authorize=(...roles)=>{
    return (req,res,next)=>{
        if(!roles.includes(req.user.role)){
            return res.status(403).json({
                success:false,
                message:"Access denied: Insufficient permissions"
            })
        }

        next()
    }
}

module.exports={protect,authorize}
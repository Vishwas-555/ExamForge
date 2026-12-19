const User = require("../models/User")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const googleAuthClient = require("../config/googleAuth")

const registerUser = async(req,res)=>{
    try{
        const {name,email,password}=req.body
        if(!name || !email || !password){
            return res.status(400).json({
                success:false,
                message:"Please provide name, email and password"
            })
        }
        const existingUser=await User.findOne({email})
        if(existingUser){
            return res.status(409).json({
                success:false,
                message:"User already exists"
            })
        }
        const hashedPassword=await bcrypt.hash(password,12)
        const user=await User.create({
                    name,
                    email,
                    password:hashedPassword
                })
                const token=jwt.sign(
                {userId:user._id},
                process.env.JWT_SECRET,
                {expiresIn:"7d"}
            )

        res.status(201).json({
            success:true,
            message:"User registered successfully",
            token,
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role
            }
        })
    }catch(error){
        console.error("Registration Error:",error)

        res.status(500).json({
            success:false,
            message:"Registration failed"
        })
    }
}

const loginUser=async(req,res)=>{
    try{
        const {email,password}=req.body

        if(!email || !password){
            return res.status(400).json({
                success:false,
                message:"Please provide email and password"
            })
        }

        const user=await User.findOne({email}).select("+password")

        if(!user){
            return res.status(401).json({
                success:false,
                message:"Invalid email or password"
            })
        }

        if(!user.isActive){
            return res.status(403).json({
                success:false,
                message:"Your account has been deactivated"
            })
        }

        const isPasswordCorrect=await bcrypt.compare(password,user.password)

        if(!isPasswordCorrect){
            return res.status(401).json({
                success:false,
                message:"Invalid email or password"
            })
        }

        const token=jwt.sign(
            {userId:user._id},
            process.env.JWT_SECRET,
            {expiresIn:"7d"}
        )

        res.status(200).json({
            success:true,
            message:"Login successful",
            token,
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role
            }
        })

    }catch(error){
        console.error("Login Error:",error)

        res.status(500).json({
            success:false,
            message:"Login failed"
        })
    }
}

const googleLogin=async(req,res)=>{
    try{
        const {idToken}=req.body
        if(!idToken){
            return res.status(400).json({
                success:false,
                message:"Please provide Google ID token"
            })
        }

        let ticket
        try{
            ticket=await googleAuthClient.verifyIdToken({
                idToken,
                audience:process.env.GOOGLE_CLIENT_ID
            })
        }catch(error){
            return res.status(401).json({
                success:false,
                message:"Invalid Google ID token"
            })
        }

        const payload=ticket.getPayload()
        if(!payload || !payload.sub || !payload.email || payload.email_verified!==true){
            return res.status(401).json({
                success:false,
                message:"Google account email is not verified"
            })
        }

        const googleId=payload.sub
        const email=payload.email.toLowerCase()

        let user=await User.findOne({googleId})
        if(!user){
            user=await User.findOne({email})
            if(user){
                if(user.googleId && user.googleId!==googleId){
                    return res.status(409).json({
                        success:false,
                        message:"This email is already linked to another Google account"
                    })
                }
                user.googleId=googleId
                await user.save()
            }else{
                user=await User.create({
                    name:payload.name || email.split("@")[0],
                    email,
                    googleId,
                    authProvider:"GOOGLE"
                })
            }
        }
        if(!user.isActive){
            return res.status(403).json({
                success:false,
                message:"Your account has been deactivated"
            })
        }
        const token=jwt.sign(
            {userId:user._id},
            process.env.JWT_SECRET,
            {expiresIn:"7d"}
        )
        res.status(200).json({
            success:true,
            message:"Google login successful",
            token,
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role
            }
        })
    }catch(error){
        console.error("Google Login Error:",error)
        res.status(500).json({
            success:false,
            message:"Google login failed"
        })
    }
}

module.exports={registerUser,loginUser,googleLogin}
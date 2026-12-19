const express=require("express")

const router=express.Router()

const {getMyProfile,updateMyProfile,getAllUsers,updateUserStatus,changeUserRole }=require("../controllers/userController")
const {protect,authorize}=require("../middleware/authMiddleware")

router.get("/me",protect,getMyProfile)
router.patch("/me",protect,updateMyProfile)
router.get("/",protect,authorize("ADMIN"),getAllUsers)
router.patch("/:userId/status",protect,authorize("ADMIN"),updateUserStatus)
router.patch("/:userId/role",protect,authorize("ADMIN"),changeUserRole)

module.exports=router
const express=require("express")
const router=express.Router()

const {getMyResults,getResultById,getExamResults,publishResult}=require("../controllers/resultController")
const {protect,authorize}=require("../middleware/authMiddleware")

router.get("/my",protect,authorize("STUDENT"),getMyResults)
router.get("/exam/:examId",protect,authorize("INSTRUCTOR","ADMIN"),getExamResults)
router.get("/:resultId",protect,authorize("STUDENT","INSTRUCTOR","ADMIN"),getResultById)
router.post("/:resultId/publish",protect,authorize("INSTRUCTOR","ADMIN"),publishResult)

module.exports=router
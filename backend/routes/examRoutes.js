const express=require("express")
const router=express.Router()

const {createExam,getAllExams,getExamById,updateExam,deactivateExam,publishExam,getAvailableExams}=require("../controllers/examController")
const {protect,authorize}=require("../middleware/authMiddleware")

router.get("/available",protect,authorize("STUDENT"),getAvailableExams)

router.post("/",protect,authorize("INSTRUCTOR","ADMIN"),createExam)
router.get("/",protect,authorize("INSTRUCTOR","ADMIN"),getAllExams)
router.get("/:examId",protect,authorize("INSTRUCTOR","ADMIN"),getExamById)
router.patch("/:examId",protect,authorize("INSTRUCTOR","ADMIN"),updateExam)
router.delete("/:examId",protect,authorize("INSTRUCTOR","ADMIN"),deactivateExam)
router.patch("/:examId/publish",protect,authorize("INSTRUCTOR","ADMIN"),publishExam)

module.exports=router
const express=require("express")
const router=express.Router()
const {startAttempt,getAttempt,submitAttempt,getMyAttempts,getSubmittedAttempts}=require("../controllers/attemptController")
const {protect,authorize}=require("../middleware/authMiddleware")

router.get("/attempts/my",protect,authorize("STUDENT"),getMyAttempts)
router.get("/attempts/instructor/submitted",protect,authorize("INSTRUCTOR","ADMIN"),getSubmittedAttempts)
router.post("/exams/:examId/attempts",protect,authorize("STUDENT"),startAttempt)
router.get("/attempts/:attemptId",protect,authorize("STUDENT"),getAttempt)
router.post("/attempts/:attemptId/submit",protect,authorize("STUDENT"),submitAttempt)


module.exports=router 
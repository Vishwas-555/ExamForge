const express=require("express")
const router=express.Router()
const {saveAnswer}=require("../controllers/answerController")
const {protect,authorize}=require("../middleware/authMiddleware")

router.put("/attempts/:attemptId/answers/:questionId",protect,authorize("STUDENT"),saveAnswer)

module.exports=router
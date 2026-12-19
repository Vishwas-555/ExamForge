const express=require("express")
const router=express.Router()
const {evaluateObjectiveAttempt,evaluateDescriptiveAnswer}=require("../controllers/evaluationController")
const {protect,authorize}=require("../middleware/authMiddleware")

router.post("/attempts/:attemptId/evaluate",protect,authorize("INSTRUCTOR","ADMIN"),evaluateObjectiveAttempt)
router.patch("/attempts/:attemptId/answers/:questionId/evaluate",protect,authorize("INSTRUCTOR","ADMIN"),evaluateDescriptiveAnswer)
module.exports=router
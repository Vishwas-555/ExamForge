const express=require("express")
const router=express.Router()

const {createQuestion,getAllQuestions,updateQuestion,deleteQuestion}=require("../controllers/questionController")
const {protect,authorize}=require("../middleware/authMiddleware")

router.post("/",protect,authorize("INSTRUCTOR","ADMIN"),createQuestion)
router.get("/",protect,authorize("INSTRUCTOR","ADMIN"),getAllQuestions)
router.patch("/:questionId",protect,authorize("INSTRUCTOR","ADMIN"),updateQuestion)
router.delete("/:questionId",protect,authorize("INSTRUCTOR","ADMIN"),deleteQuestion)

module.exports=router
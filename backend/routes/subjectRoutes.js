const express=require("express")
const router=express.Router()

const {createSubject,getAllSubjects,updateSubject,deleteSubject,updateSubjectStatus}=require("../controllers/subjectController")
const {protect,authorize}=require("../middleware/authMiddleware")

router.post("/",protect,authorize("ADMIN"),createSubject)
router.get("/",protect,getAllSubjects)
router.patch("/:subjectId",protect,authorize("ADMIN"),updateSubject)
router.delete("/:subjectId",protect,authorize("ADMIN"),deleteSubject)
router.patch("/:subjectId/status",protect,authorize("ADMIN"),updateSubjectStatus)

module.exports=router
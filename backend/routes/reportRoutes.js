const express=require("express")
const router=express.Router()

const {requestReport,getReportStatus}=require("../controllers/reportController")
const {protect,authorize}=require("../middleware/authMiddleware")

router.post("/:examId",protect,authorize("INSTRUCTOR","ADMIN"),requestReport)
router.get("/:jobId",protect,authorize("INSTRUCTOR","ADMIN"),getReportStatus)

module.exports=router
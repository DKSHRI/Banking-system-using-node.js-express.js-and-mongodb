const express=require("express")
const router=express.Router()
const authMiddleware=require("../middleware/auth.middleware")
const transactionController=require("../controllers/transaction.controller")

// Every transaction route written below this line requires a logged-in user.
router.use(authMiddleware)

router.post("/",transactionController.createTransaction)

module.exports=router

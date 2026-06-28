const express=require("express")
const router=express.Router()
const authMiddleware=require("../middleware/auth.middleware")
const accountController=require("../controllers/account.controller")

router.use(authMiddleware)

router.post("/",accountController.createAccount)
router.get("/",accountController.getAccounts)
router.get("/:accountId/balance",accountController.getAccountBalance)

module.exports=router

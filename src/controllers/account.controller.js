const mongoose=require("mongoose")
const accountModel=require("../Model/account.model")

async function createAccount(req,res) {
    const {currency}=req.body || {}

    const account=await accountModel.create({
        user:req.user._id,
        currency:currency || "INR"
    })

    return res.status(201).json({
        account,
        status:"success"
    })
}

async function getAccounts(req,res) {
    const accounts=await accountModel.find({
        user:req.user._id
    })

    return res.status(200).json({
        accounts,
        status:"success"
    })
}

async function getAccountBalance(req,res) {
    const {accountId}=req.params

    if (!mongoose.isValidObjectId(accountId)){
        return res.status(400).json({
            message:"accountId must be a valid account id",
            status:"failed"
        })
    }

    const account=await accountModel.findOne({
        _id:accountId,
        user:req.user._id
    })

    if (!account){
        return res.status(404).json({
            message:"account does not exist",
            status:"failed"
        })
    }

    const balance=await account.getBalance()

    return res.status(200).json({
        account,
        balance,
        status:"success"
    })
}

module.exports={
    createAccount,
    getAccounts,
    getAccountBalance
}

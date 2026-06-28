const mongoose=require("mongoose")
const transactionModel=require("../Model/transction.model")
const accountModel=require("../Model/account.model")
const ledgerModel=require("../Model/ledger.model")

/**
 * THE TRANSFER FLOW:
 * 1. Validate request
 * 2. Validate idempotency key
 * 3. Check account status
 * 4. Derive sender balance from ledger
 * 5. Create transaction (PENDING)
 * 6. Create DEBIT ledger entry
 * 7. Create CREDIT ledger entry
 * 8. Mark transaction COMPLETED
 * 9. Commit MongoDB session
 */
async function createTransaction(req,res) {
    const {fromAccount,toAccount,amount,idempotencyKey}=req.body || {}

    if (!fromAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message:"fromAccount, toAccount, amount and idempotencyKey are required",
            status:"failed"
        })
    }

    if (!mongoose.isValidObjectId(fromAccount) || !mongoose.isValidObjectId(toAccount)){
        return res.status(400).json({
            message:"fromAccount and toAccount must be valid account ids",
            status:"failed"
        })
    }

    if (fromAccount === toAccount){
        return res.status(400).json({
            message:"fromAccount and toAccount cannot be the same",
            status:"failed"
        })
    }

    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0){
        return res.status(400).json({
            message:"amount must be a number greater than zero",
            status:"failed"
        })
    }

    const session=await mongoose.startSession()
    let transaction
    let responseStatus=201

    try {
        await session.withTransaction(async ()=>{
            const fromUserAccount=await accountModel.findOne({
                _id:fromAccount
            }).session(session)

            const toUserAccount=await accountModel.findOne({
                _id:toAccount
            }).session(session)

            if (!fromUserAccount || !toUserAccount){
                const error=new Error("fromAccount or toAccount does not exist")
                error.statusCode=404
                throw error
            }

            if (fromUserAccount.user.toString() !== req.user._id.toString()){
                const error=new Error("you can only transfer money from your own account")
                error.statusCode=403
                throw error
            }

            if (fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE"){
                const error=new Error("both accounts must be active")
                error.statusCode=400
                throw error
            }

            if (fromUserAccount.currency !== toUserAccount.currency){
                const error=new Error("both accounts must use the same currency")
                error.statusCode=400
                throw error
            }

            const existingTransaction=await transactionModel.findOne({
                idempotencyKey:idempotencyKey
            }).session(session)

            if (existingTransaction){
                if (existingTransaction.fromAccount.toString() !== fromAccount){
                    const error=new Error("idempotencyKey is already used for another transaction")
                    error.statusCode=409
                    throw error
                }

                transaction=existingTransaction
                responseStatus=200
                return
            }

            // Updating the sender account makes concurrent transfers conflict and retry safely.
            await accountModel.updateOne({
                _id:fromAccount
            },{
                $set:{
                    updatedAt:new Date()
                }
            },{
                session
            })

            const balance=await fromUserAccount.getBalance(session)

            if (balance < amount){
                const error=new Error("insufficient account balance")
                error.statusCode=400
                throw error
            }

            const createdTransactions=await transactionModel.create([{
                fromAccount,
                toAccount,
                amount,
                idempotencyKey,
                status:"pending"
            }],{
                session
            })

            transaction=createdTransactions[0]

            await ledgerModel.create([
                {
                    account:fromAccount,
                    amount,
                    transaction:transaction._id,
                    type:"DEBIT"
                },
                {
                    account:toAccount,
                    amount,
                    transaction:transaction._id,
                    type:"CREDIT"
                }
            ],{
                session,
                // Mongoose requires ordered:true when multiple documents are created with a session.
                ordered:true
            })

            transaction.status="completed"
            await transaction.save({session})
        })

        return res.status(responseStatus).json({
            transaction,
            status:"success"
        })
    } catch (error) {
        if (error.code === 11000){
            const existingTransaction=await transactionModel.findOne({
                idempotencyKey:idempotencyKey
            })

            if (existingTransaction && existingTransaction.fromAccount.toString() === fromAccount){
                return res.status(200).json({
                    transaction:existingTransaction,
                    status:"success"
                })
            }
        }

        return res.status(error.statusCode || 500).json({
            message:error.statusCode ? error.message : "transaction could not be completed",
            status:"failed"
        })
    } finally {
        await session.endSession()
    }
}

module.exports={createTransaction}

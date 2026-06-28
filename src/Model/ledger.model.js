

const mongoose=require("mongoose");
const ledgerschema=new mongoose.Schema({
    account:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"account",
        required:[true],
        index:true,
        immutable:true
    },
    amount:{
        type:Number,
        required:[true],
        immutable:true

    },
    transaction:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"transaction",
        required:[true],
        index:true,
        immutable:true 

    },
    type:{
        type:String,
        enum:
        {
            values:["CREDIT","DEBIT"],
            message:"type can be either credit and debit"

        },
        required:[true],
        immutable:true


    }
})
function preventledgermodifacation() {
    throw new Error("ledger entry are immutable cant be modified");
    
    
}
ledgerschema.pre('updateOne',preventledgermodifacation)
ledgerschema.pre('findOneAndReplace',preventledgermodifacation)
ledgerschema.pre('findOneAndDelete',preventledgermodifacation)
ledgerschema.pre('findOneAndUpdate',preventledgermodifacation)
ledgerschema.pre('updateOne',preventledgermodifacation)
ledgerschema.pre('deleteOne',preventledgermodifacation)
ledgerschema.pre('remove',preventledgermodifacation)
ledgerschema.pre('deleteMany',preventledgermodifacation)
const ledgermodel=mongoose.model('ledger',ledgerschema)
module.exports=ledgermodel;

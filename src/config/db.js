const mongoose=require("mongoose")
const dns=require("dns")

dns.setServers(["8.8.8.8", "1.1.1.1"])

function connectToDb(params) {
    return mongoose.connect(process.env.MONGODB_URI)
    .then(()=>{
        console.log("server is connected to db");
        
    })
    .catch(err=>{
        console.log("ERROR WHILE CONNECTING TO DB");
        console.log(err.message);
        process.exit(1)
        
    })
}
module.exports=connectToDb

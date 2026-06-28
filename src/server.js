//for server start
require("dotenv").config({ quiet: true })
const app = require("./app")
const connectToDb=require("./config/db")

connectToDb().then(()=>{
    app.listen(3000,()=>{
        console.log("server is running on 3000");
    })
})

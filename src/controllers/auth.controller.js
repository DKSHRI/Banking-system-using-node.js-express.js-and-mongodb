const userModel=require("../Model/user.model")
const jwt=require("jsonwebtoken")
/** 
* - user register controller
* - Post /api/register
*/
async function userRegisterController(req,res) {
    const{email,password,name}=req.body || {}
    if (!email || !password || !name){
        return res.status(400).json({
            message:"email, password and name are required",
            status:"failed"
        })
    }
    const isExist=await userModel.findOne({
        email:email
    })
    if (isExist){
        return res.status(422).json({
            message:"DUBARA AYA BEHENKELODE PASWORD YDD NHI TO FORGET PASSWORD KRNA",
            status:"failed"
        })
    }
    const user=await userModel.create({
        email,password,name
    })
    const token=jwt.sign({userId:user._id},process.env.JWT_SECRET,{expiresIn:"3d"})
    res.cookie("token",token)
    res.status(201).json({
        user:{
            _id:user._id,
            email:user.email,
            name:user.name
        },
        token
    })
}
/**
 * 
user login controller
 */
async function userLoginController(req,res) {
    const {email,password}=req.body || {}
    if (!email || !password){
        return res.status(400).json({
            message:"email and password are required",
            status:"failed"
        })
    }
    const user=await userModel.findOne({
        email:email
    // Password has select:false in the model, so login must explicitly include it.
    }).select("+password email name")
    if (!user){
        return res.status(401).json({
            message:"email is invalid"
        })
    }
    const isValidPassword=await user.comparePassword(password)
    if(!isValidPassword){
        return res.status(401).json({
             message:"password is invalid"
        })
    }
    const token=jwt.sign({userId:user._id},process.env.JWT_SECRET,{expiresIn:"3d"})
    res.cookie("token",token)
    res.status(200).json({
        user:{
            _id:user._id,
            email:user.email,
            name:user.name
        },
        token
    })
}
    

module.exports={userRegisterController,
    userLoginController
}

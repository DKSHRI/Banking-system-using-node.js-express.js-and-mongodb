const jwt=require("jsonwebtoken")
const userModel=require("../Model/user.model")

async function authMiddleware(req,res,next) {
    try {
        const cookieToken=req.cookies && req.cookies.token
        const authorization=req.headers.authorization
        const headerToken=authorization && authorization.startsWith("Bearer ")
            ? authorization.split(" ")[1]
            : null
        const token=cookieToken || headerToken

        if (!token){
            return res.status(401).json({
                message:"authentication token is required",
                status:"failed"
            })
        }

        const decoded=jwt.verify(token,process.env.JWT_SECRET)
        const user=await userModel.findById(decoded.userId).select("-password")

        if (!user){
            return res.status(401).json({
                message:"user does not exist",
                status:"failed"
            })
        }

        req.user=user
        next()
    } catch (error) {
        return res.status(401).json({
            message:"invalid or expired token",
            status:"failed"
        })
    }
}

module.exports=authMiddleware

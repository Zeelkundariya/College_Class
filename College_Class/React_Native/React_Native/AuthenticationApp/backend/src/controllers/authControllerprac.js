const User = require("../models/User");
const { login } = require("./authController");


const register = async(req, res)=>{
    try{
        const {email , password} = req.body;

        if(!email || !password){
            return res.status(400).json({
                message:"Enter Email and password required"
            })
        }

        const existingUser = await User.findOne({email})

        if(!existingUser){
            return res.status(400).json({
                message:"Email already exist"
            })
        }

        const user = await User.create({
            email, password
        })

        res.json({
            message:"Registration Successfully"
        })
    }
    catch(error){
        return res.status(500).json({
            message:"Server Error"
        })
    }
}



const login = async (req, res)=>{
    try{
        const {email, password} = req.body;

        const user = User.findOne({
            email,password
        })

        if(!user){
            return res.status(401).json({
                message:"Invalid Email"
            })
        }

        res.json({
            message:"Login Successfully"
        })
    }
    catch(error){
        return res.status(500).json({
            message:"Server Error"
        })
    }
}


module.exports = {register, login}
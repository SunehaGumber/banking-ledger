const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');
const emailService = require('../services/email.service');
const tokenBlackListModel = require('../models/blackList.model');

/**
 * user register controller
 * POST api/auth/register
 */

async function userRegisterController(req,res) {
    const { email, username, password } = req.body;

    const ifExists = await userModel.findOne({
        email
    })
    if (ifExists) {
        return res.status(422).json({
            message: "User already exists!"
        })
    }
    
    const user = await userModel.create({
        email,username,password
    })
    const token = jwt.sign({
        id:user._id
    }, process.env.JWT_SECRET, {
        expiresIn:"3d"
    })
    res.cookie("token",token)
    res.status(201).json({
        message: "user created successfully!",
        user: {
            id: user._id,
            email: user.email,
            username:user.username,
        },token
    })
    await emailService.sendRegistrationEmail(user.email, user.username);
}

/**
 * user login controller
 * post api/auth/login
 */

async function userLoginController(req, res) {
    const { email, password } = req.body;

    const user = await userModel.findOne({
        email
    }).select("+password")
    
    if (!user) {
        return res.status(401).json({
            message:"user don't exists!"
        })
    }
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
          return res.status(401).json({
            message:"INVALID credentials"
        })
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn:"3d"
    })

    res.cookie("token", token);
    return res.status(200).json({
        message: "login successfull!",
        user: {
            id: user._id,
            email: user.email,
            username:user.username
        },token
    })
}

/**
 * user logout contoller
 * post -api/auth/logout
 */

async function userLogOutController(req, res) {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]
    
    if (!token) {
        return res.status(400).json({
            message:"user already logged out!"
        })
    }

    res.clearCookie("token")
    
    await tokenBlackListModel.create({
        token:token
    })

    res.status(200).json({
        message:"user logged out successfully!"
    })

}

module.exports={userRegisterController,userLoginController,userLogOutController}
const bcrypt = require('bcrypt');
const UserModel = require('./../models/User');
const jwt=require('jsonwebtoken');


const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email, and password are required."
            });
        }

        const UserExists=await UserModel.findOne({email})
        if(UserExists){
            return res.status(400).json({
                success:false,
                message: "User already registered"
            })
        }

        const hashPass = await bcrypt.hash(password, 10);
        const user = await UserModel.create({
            name,
            email,
            password: hashPass
        });

        return res.status(201).json({
            success: true,
            message: "Successfully signed up",
            data: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error during signup."
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }
        const user = await UserModel.findOne({ email });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const verify = await bcrypt.compare(password, user.password);
        if (!verify) {
            return res.status(401).json({
                message: "Unauthorized access",
                success: false
            });
        }
        const accessToken=jwt.sign({
            id: user.id,
            name: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        )
        res.cookie('accessToken',accessToken,{
            httpOnly: true,
            secure: true,
            sameSite: "none"
        })
        
        return res.status(200).json({
            success: true,
            message: "Login successful",
            accessToken,
            data: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error during login."
        });
    }
};

module.exports = { signup, login };

import User from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import generateToken from "../utils/generateToken.js";
dotenv.config();



export const signupuser = async (req, res) => {
    try{
        const {name,email,password} = req.body;
        if(!name || !email || !password){
            return res.status(400).json({message:"Please fill all the fields"});
        }   
        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(400).json({message:"User already exists"});
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            name,
            email, 
            password: hashedPassword,
        });
        await newUser.save();
        res.status(201).json({message:"User registered successfully"});
        if(newUser){
            generateToken(res, newUser._id);
            return res.status(201).json({
                _id: newUser._id,
                name: newUser.name,
                email: newUser.email,
            });
        }
        else {
            return res.status(400).json({message:"Invalid user data"});
        }

    }

    catch(error){
        res.status(500).json({message:"Server error"});
    }

};

export const loginuser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Please fill all the fields" });
        }

        const newUser = await User.findOne({ email });
        if (!newUser) {
            return res.status(400).json({ message: "User does not exist" });
        }

        const isPasswordValid = await bcrypt.compare(password, newUser.password);
        if (!isPasswordValid) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        generateToken(res, newUser._id);
        return res.status(200).json({
            _id: newUser._id,
            name: newUser.name,
            email: newUser.email,
        });

    } catch (error) {
        console.error(error);   
        res.status(500).json({ message: "Server error" });
    }
};
export const getUserProfileById = async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");
  if (user) res.json(user);
  else res.status(404).json({ message: "User not found" });
    };
export const logoutuser = async (req, res) => {res.cookie("jwt", "", {
    httpOnly: true,
    expires: new Date(0),
  });
  res.json({ message: "Logged out successfully" });};

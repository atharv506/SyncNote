import mongoose from "mongoose";
import bcrypt from "bcryptjs";



const userSchenma = mongoose.Schema({
    name:{ type: String, required: true },
    email:{ type: String, required: true, unique: true },
    password:{ type: String, required: true },
},{
    timestamps: true,   }   )


const User = mongoose.model("User", userSchenma);

export default User;

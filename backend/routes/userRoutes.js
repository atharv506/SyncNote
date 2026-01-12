import express from "express"
import bcrypt from "bcryptjs"
import { signupuser, loginuser,getUserProfileById,logoutuser } from "../controllers/userController.js";   
const router = express.Router()
import protect from "../middleware/authMiddleware.js";


router.post('/signup',signupuser)
router.post('/login', loginuser)
router.post('/logout',logoutuser)

router.get('/profile', protect,getUserProfileById);
export default router
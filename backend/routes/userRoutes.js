import express from "express"
import bcrypt from "bcryptjs"
import { signupuser, loginuser,getUserProfileById,logoutuser } from "../controllers/userController.js";   
const router = express.Router()
import protect from "../middleware/authMiddleware.js";


router.post('/signup',signupuser)
router.post('/login', loginuser)
router.post('/logout',logoutuser)

router.get('/profile', protect,getUserProfileById);
router.get('/me', protect, async (req, res) => {
  try {
    // req.user is already set by your protect middleware
    res.status(200).json({
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;

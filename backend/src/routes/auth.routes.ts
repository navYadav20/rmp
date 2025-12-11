import { Router } from "express";
import {
  loginUser,
  registerUser,
  getMe,
  sendOtp,
  verifyOtp,
} from "../controllers/auth.controller";
import { authenticateToken } from "../middleware/auth.middleware";

const router = Router();

// Public Routes
router.post("/login", loginUser);
router.post("/register", registerUser); // You might want to protect this later so only Admins can create users

// Protected Routes
router.get("/me", authenticateToken, getMe);

// OTP Routes
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);

export default router;

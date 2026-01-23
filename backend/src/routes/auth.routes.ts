import { Router } from "express";
import {
  loginUser,
  registerUser,
  getMe,
  sendOtp,
  verifyOtp,
} from "../controllers/auth.controller";
import { authenticateToken,requireAdmin } from "../middleware/auth.middleware";

const router = Router();

// Public Routes
router.post("/login", loginUser);

// Protected Routes
router.get("/me", authenticateToken, getMe);
router.post("/register", authenticateToken,requireAdmin, registerUser); 

// OTP Routes
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);

export default router;

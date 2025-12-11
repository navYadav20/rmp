import { Router } from "express";
import {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/user.controller";
import { authenticateToken, requireAdmin } from "../middleware/auth.middleware";

const router = Router();

// protected all routes with authentication
// require 'Admin' role for modifying data
router.get("/", authenticateToken, requireAdmin, getAllUsers);
router.post("/", authenticateToken, requireAdmin, createUser);
router.put("/:id", authenticateToken, requireAdmin, updateUser);
router.delete("/:id", authenticateToken, requireAdmin, deleteUser);

export default router;

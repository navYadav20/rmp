// backend/src/routes/education.route.ts
import { Router } from "express";
import { searchEducation } from "../controllers/education.controller";
import { authenticateToken } from "../middleware/auth.middleware";

const router = Router();

// Route: /api/v1/education/search?q=...
router.get("/search", authenticateToken, searchEducation);
export default router;

import { Router } from "express";
import { searchJobCodes } from "../controllers/job.controller";
import { authenticateToken } from "../middleware/auth.middleware";

const router = Router();

// /api/v1/jobs/search-codes
router.get("/search-codes", authenticateToken, searchJobCodes);

export default router;

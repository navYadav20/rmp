// backend/src/routes/applicationNo.routes.ts
import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware";
import { searchApplicationNos } from "../controllers/applicationNo.controller";

const router = Router();

// GET /api/v1/application-no/search-ids?q=...
router.get("/search-ids", authenticateToken, searchApplicationNos);
export default router;

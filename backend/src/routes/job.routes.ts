import { Router } from "express";
import { getJobForApplication } from "../controllers/job.controller";

const router = Router();

// GET /api/v1/jobs/:id/check
router.get("/:id/check", getJobForApplication);

export default router;

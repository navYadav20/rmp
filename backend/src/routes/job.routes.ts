import { Router } from "express";
import {
  getJobForApplication,
  createJob,
  getAllJobs,
  updateJob,
  deleteJob,
  getJobById,
} from "../controllers/job.controller";
import { authenticateToken } from "../middleware/auth.middleware";

const router = Router();

// GET /api/v1/jobs/:id/check pubilic route
router.get("/:id/check", getJobForApplication);

router.post("/", authenticateToken,createJob);
router.get("/", authenticateToken,getAllJobs);
router.get("/:id", authenticateToken,getJobById); 
router.put("/:id", authenticateToken,updateJob);
router.delete("/:id", authenticateToken,deleteJob);

export default router;

import { Router } from "express";
import {
  getJobForApplication,
  createJob,
  getAllJobs,
  updateJob,
  deleteJob,
  getJobById,
} from "../controllers/job.controller";

const router = Router();

// GET /api/v1/jobs/:id/check pubilic route
router.get("/:id/check", getJobForApplication);

router.post("/", createJob);
router.get("/", getAllJobs);
router.get("/:id", getJobById); // read one
router.put("/:id", updateJob);
router.delete("/:id", deleteJob);

export default router;

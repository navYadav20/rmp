import { Router } from "express";
import {
  parseResume,
  submitApplication,
  getApplications,
  updateApplicant,
  getResumeUrl,
} from "../controllers/applicant.controller";
import { _parseUpload, submitUpload } from "../middleware/upload.middleware";

const router = Router();

// route for parsing resume
router.post("/parse-resume", _parseUpload.single("resume"), parseResume);

// route for submitting  full application
router.post("/submit", submitUpload.single("resume"), submitApplication);

// route for admin to get all applications
router.get("/", getApplications);

//route for update applicants info
router.put("/:id", submitUpload.single("resume"), updateApplicant);

router.get("/:id/resume", getResumeUrl);

export default router;

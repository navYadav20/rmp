import { Router } from "express";
import {
  parseResume,
  submitApplication,
  getApplications,
  updateApplicant,
  getResumeUrl,
  bulkImportApplicants,
} from "../controllers/applicant.controller";
import { _parseUpload, submitUpload } from "../middleware/upload.middleware";
import { authenticateToken } from "../middleware/auth.middleware";

const router = Router();

// public route for parsing resume
router.post("/parse-resume", _parseUpload.single("resume"), parseResume);

// public route for submitting  full application
router.post("/submit", submitUpload.single("resume"), submitApplication);

// route for to get all applications
router.get("/", authenticateToken, getApplications);

//route for updating applicants info
router.put("/:id", authenticateToken,submitUpload.single("resume"), updateApplicant);

// route for resume URL S3
router.get("/:id/resume", authenticateToken, getResumeUrl);

// route for bulk import applicants
router.post("/bulk-import", authenticateToken, bulkImportApplicants);
export default router;

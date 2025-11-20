import { Router } from 'express';
import { getJobForApplication } from '../controllers/job.controller';

const router = Router();

// GET /api/v1/jobs/:id/check
// We use '/:id/check' to be specific that this is for validation, 
// though just '/:id' would also work.
router.get('/:id/check', getJobForApplication);

export default router;
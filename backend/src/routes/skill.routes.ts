import { Router } from 'express';
import { searchSkills } from '../controllers/skill.controller';

const router = Router();

// GET /api/v1/skills/search?q=...
router.get('/search', searchSkills);

export default router;
import { Request, Response } from 'express';
import { searchSkillsInDb } from '../services/skill.service';

export const searchSkills = async (req: Request, res: Response) => {
  try {
    // Get the query parameter 'q' (e.g. ?q=javascript)
    const query = req.query.q as string || '';

    const skills = await searchSkillsInDb(query);

    res.status(200).json(skills);
  } catch (error: any) {
    console.error('Error searching skills:', error);
    res.status(500).send({ message: 'Error searching skills', error: error.message });
  }
};
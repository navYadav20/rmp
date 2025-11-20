import { Request, Response } from 'express';
import pool from '../config/db';
import { RowDataPacket } from 'mysql2';

export const getJobForApplication = async (req: Request, res: Response) => {
  try {
    const jobId = req.params.id;

    // 1. Query the database for this specific job
    const sql = `
      SELECT id, title, job_code, is_published, expiry_date 
      FROM jobs 
      WHERE id = ?
    `;
    
    const [rows] = await pool.query<RowDataPacket[]>(sql, [jobId]);

    // 2. Check if job exists
    if (rows.length === 0) {
      return res.status(404).json({ 
        valid: false, 
        message: "Job not found." 
      });
    }

    const job = rows[0];

    // 3. Check if job is published
    // Note: MySQL booleans are often returned as 1 or 0 numbers
    if (!job.is_published) {
      return res.status(400).json({ 
        valid: false, 
        message: "This job is no longer accepting applications (Closed)." 
      });
    }

    // 4. Check if job has expired
    const now = new Date();
    const expiryDate = new Date(job.expiry_date);

    if (job.expiry_date && expiryDate < now) {
      return res.status(400).json({ 
        valid: false, 
        message: "This job posting has expired." 
      });
    }

    // 5. If all checks pass, return success
    return res.status(200).json({
      valid: true,
      job: {
        id: job.id,
        title: job.title,
        job_code: job.job_code
      }
    });

  } catch (error: any) {
    console.error('Error fetching job:', error);
    res.status(500).send({ message: 'Internal server error checking job status' });
  }
};
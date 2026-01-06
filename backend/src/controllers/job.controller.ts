import { Request, Response } from "express";
import pool from "../config/db";
import { RowDataPacket, ResultSetHeader } from "mysql2";

export const getJobForApplication = async (req: Request, res: Response) => {
  try {
    const jobId = req.params.id;

    //  query the database for specific job
    const sql = `
      SELECT id, title, job_code, is_published,publish_date, expiry_date, currency 
      FROM jobs 
      WHERE id = ?
    `;

    const [rows] = await pool.query<RowDataPacket[]>(sql, [jobId]);

    //  check if job exists
    if (rows.length === 0) {
      return res.status(404).json({
        valid: false,
        message: "Job not found.",
      });
    }

    const job = rows[0];

    //  check 1 if job is published
    if (!job.is_published) {
      return res.status(400).json({
        valid: false,
        message: "This job is no longer accepting applications (Closed).",
      });
    }

    // check if job Active/Inactive
    const now = new Date();
    const expiryDate = new Date(job.expiry_date);
    const publishDate = new Date(job.publish_date);

    // check 2
    if (publishDate > now && job.publish_date) {
      return res.status(400).json({
        valid: false,
        message: "This job posting is not yet active",
      });
    }

    // check 3
    if (job.expiry_date && expiryDate < now) {
      return res.status(400).json({
        valid: false,
        message: "This job posting has expired",
      });
    }

    //  if all checks pass, return success
    return res.status(200).json({
      valid: true,
      job: {
        id: job.id,
        title: job.title,
        job_code: job.job_code,
        currency: job.currency,
      },
    });
  } catch (error: any) {
    console.error("Error fetching job:", error);
    res
      .status(500)
      .send({ message: "Internal server error checking job status" });
  }
};

// create new job
export const createJob = async (req: Request, res: Response) => {
  try {
    const {
      title,
      job_code,
      short_description,
      description,
      employment_type,
      seniority_level,
      category,
      min_experience,
      max_experience,
      min_ctc,
      max_ctc,
      currency,
      location_city,
      location_state,
      location_country,
      is_remote_allowed,
      skills,
      tags,
      responsibilities,
      qualifications,
      perks,
      apply_link,
      contact_email,
      contact_phone,
      is_published,
      publish_date,
      expiry_date,
      created_by,
    } = req.body;

    const sql = `
      INSERT INTO jobs (
        title, job_code, short_description, description,
        employment_type, seniority_level, category,
        min_experience, max_experience, min_ctc, max_ctc, currency,
        location_city, location_state, location_country, is_remote_allowed,
        skills, tags, responsibilities, qualifications, perks,
        apply_link, contact_email, contact_phone,
        is_published, publish_date, expiry_date, created_by, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    // convert arrays to JSON strings for storage
    const skillsJson = JSON.stringify(skills || []);
    const tagsJson = JSON.stringify(tags || []);
    const publishStatus = is_published ? 1 : 0;
    const remoteStatus = is_remote_allowed ? 1 : 0;

    const [result] = await pool.query<ResultSetHeader>(sql, [
      title,
      job_code,
      short_description,
      description,
      employment_type,
      seniority_level,
      category,
      min_experience,
      max_experience,
      min_ctc,
      max_ctc,
      currency || "INR",
      location_city,
      location_state,
      location_country || "India",
      remoteStatus,
      skillsJson,
      tagsJson,
      responsibilities,
      qualifications,
      perks,
      apply_link,
      contact_email,
      contact_phone,
      publishStatus,
      publish_date,
      expiry_date,
      created_by,
      created_by,
    ]);

    res
      .status(201)
      .json({ message: "Job created successfully", jobId: result.insertId });
  } catch (error: any) {
    console.error("Error creating job:", error);
    res
      .status(500)
      .send({ message: "Error creating job", error: error.message });
  }
};

// get all Jobs (with search & Filters)
export const getAllJobs = async (req: Request, res: Response) => {
  try {
    let query = `SELECT * FROM jobs WHERE 1=1`;
    const params: any[] = [];

    // Search Filter
    if (req.query.search) {
      query += ` AND (title LIKE ? OR job_code LIKE ?)`;
      const searchTerm = `%${req.query.search}%`;
      params.push(searchTerm, searchTerm);
    }

    // status Filter
    if (req.query.status) {
      if (req.query.status === "active") {
        query += ` AND is_published = 1`;
      } else if (req.query.status === "closed") {
        query += ` AND is_published = 0`;
      }
    }

    query += ` ORDER BY created_at DESC`;

    const [rows] = await pool.query(query, params);
    res.status(200).json(rows);
  } catch (error: any) {
    console.error("Error fetching jobs:", error);
    res.status(500).send({ message: "Error fetching jobs" });
  }
};

// get job by id
export const getJobById = async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM jobs WHERE id = ?`,
      [req.params.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ message: "Job not found" });
    res.status(200).json(rows[0]);
  } catch (error: any) {
    res.status(500).send({ message: "Error fetching job details" });
  }
};

//  update job
export const updateJob = async (req: Request, res: Response) => {
  try {
    const jobId = req.params.id;
    const {
      title,
      job_code,
      short_description,
      description,
      employment_type,
      seniority_level,
      category,
      min_experience,
      max_experience,
      min_ctc,
      max_ctc,
      currency,
      location_city,
      location_state,
      location_country,
      is_remote_allowed,
      skills,
      tags,
      responsibilities,
      qualifications,
      perks,
      apply_link,
      contact_email,
      contact_phone,
      is_published,
      publish_date,
      expiry_date,
      updated_by,
    } = req.body;

    const sql = `
      UPDATE jobs SET
        title=?, job_code=?, short_description=?, description=?,
        employment_type=?, seniority_level=?, category=?,
        min_experience=?, max_experience=?, min_ctc=?, max_ctc=?, currency=?,
        location_city=?, location_state=?, location_country=?, is_remote_allowed=?,
        skills=?, tags=?, responsibilities=?, qualifications=?, perks=?,
        apply_link=?, contact_email=?, contact_phone=?,
        is_published=?, publish_date=?, expiry_date=?, updated_by=?, updated_at=NOW()
      WHERE id=?
    `;

    const skillsJson = JSON.stringify(skills || []);
    const tagsJson = JSON.stringify(tags || []);
    const publishStatus = is_published ? 1 : 0;
    const remoteStatus = is_remote_allowed ? 1 : 0;

    await pool.query(sql, [
      title,
      job_code,
      short_description,
      description,
      employment_type,
      seniority_level,
      category,
      min_experience,
      max_experience,
      min_ctc,
      max_ctc,
      currency,
      location_city,
      location_state,
      location_country,
      remoteStatus,
      skillsJson,
      tagsJson,
      responsibilities,
      qualifications,
      perks,
      apply_link,
      contact_email,
      contact_phone,
      publishStatus,
      publish_date,
      expiry_date,
      updated_by,
      jobId,
    ]);

    res.status(200).json({ message: "Job updated successfully" });
  } catch (error: any) {
    console.error("Error updating job:", error);
    res.status(500).send({ message: "Error updating job" });
  }
};

//  delete job
export const deleteJob = async (req: Request, res: Response) => {
  try {
    await pool.query(`DELETE FROM jobs WHERE id = ?`, [req.params.id]);
    res.status(200).json({ message: "Job deleted successfully" });
  } catch (error: any) {
    res.status(500).send({ message: "Error deleting job" });
  }
};

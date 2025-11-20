import { Request, Response } from "express";
import pool from "../config/db";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import { parseResumeText } from "../services/parser.service";
// import { parseResumeText } from '../services/skill.service';

// api  parse resume and return data
export const parseResume = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).send({ message: "No file uploaded." });
    }
    const data = await parseResumeText(req.file);
    res.status(200).send(data);
  } catch (error: any) {
    res
      .status(500)
      .send({ message: "Error parsing resume", error: error.message });
  }
};

// api submit application
export const submitApplication = async (req: Request, res: Response) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const {
      name,
      email,
      contact_no,
      skills,
      experience_years,
      current_ctc,
      expected_ctc,
      notice_period_days,
      ready_for_contract,
      location,
      job_id,
    } = req.body;

    // Handle job_id: It might be an empty string "" if coming from general form
    // We treat "undefined", "null", or "" as NO JOB.
    let jobIdToApply = job_id || req.query.job_id;
    if (
      jobIdToApply === "" ||
      jobIdToApply === "null" ||
      jobIdToApply === "undefined"
    ) {
      jobIdToApply = null;
    }

    if (!req.file) {
      await connection.rollback();
      return res.status(400).send({ message: "Resume file is required." });
    }

    const resume_filename = req.file.filename;
    const isContractReady = ["true", "1", true, "yes"].includes(
      ready_for_contract
    );

    // --- STEP 1: HANDLE APPLICANT (Upsert) - ALWAYS RUNS ---

    // Check if applicant exists by Email OR Phone
    const checkSql = `SELECT id FROM applicants WHERE email = ? OR contact_no = ? LIMIT 1`;
    const [existingRows] = await connection.query<RowDataPacket[]>(checkSql, [
      email,
      contact_no,
    ]);

    let applicantId: number;

    if (existingRows.length > 0) {
      applicantId = existingRows[0].id;

      const updateSql = `
        UPDATE applicants SET 
          name = ?, email = ?, contact_no = ?, skills = ?, experience_years = ?, 
          current_ctc = ?, expected_ctc = ?, notice_period_days = ?, 
          ready_for_contract = ?, location = ?, resume_filename = ?, cv_upload_date = NOW()
        WHERE id = ?
      `;

      await connection.query(updateSql, [
        name,
        email,
        contact_no,
        skills,
        experience_years,
        current_ctc,
        expected_ctc,
        notice_period_days,
        isContractReady,
        location,
        resume_filename,
        applicantId,
      ]);
    } else {
      const insertSql = `
        INSERT INTO applicants (
          name, email, contact_no, skills, experience_years, current_ctc,
          expected_ctc, notice_period_days, ready_for_contract, location, resume_filename
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const [result] = await connection.query<ResultSetHeader>(insertSql, [
        name,
        email,
        contact_no,
        skills,
        experience_years,
        current_ctc,
        expected_ctc,
        notice_period_days,
        isContractReady,
        location,
        resume_filename,
      ]);

      applicantId = result.insertId;
    }

    // --- STEP 2: HANDLE JOB APPLICATION (Link) - ONLY IF JOB ID EXISTS ---

    if (jobIdToApply) {
      const applicationSql = `
          INSERT INTO job_applications (job_id, applicant_id, status)
          VALUES (?, ?, 'APPLIED')
        `;

      try {
        await connection.query(applicationSql, [jobIdToApply, applicantId]);
      } catch (appError: any) {
        // Check for duplicate entry (Error Code 1062)
        if (appError.code === "ER_DUP_ENTRY") {
          // If they already applied, we just commit the Applicant update and return success (or a specific warning if you prefer)
          await connection.commit();
          return res.status(200).send({
            message: "Profile updated. (You have already applied for this job)",
          });
        } else {
          throw appError;
        }
      }

      await connection.commit();
      res.status(201).send({ message: "Application submitted successfully!" });
    } else {
      // --- General Registration (No Job ID) ---
      await connection.commit();
      res.status(201).send({ message: "Profile registered successfully!" });
    }
  } catch (error: any) {
    await connection.rollback();
    console.error("Submission Error:", error);
    res
      .status(500)
      .send({ message: "Error submitting application", error: error.message });
  } finally {
    connection.release();
  }
};

// api 3 get all applications  with Filters
export const getApplications = async (req: Request, res: Response) => {
  try {
    let query = "SELECT * FROM applicants WHERE 1=1";
    const params: (string | number | boolean)[] = [];

    const getNumberValue = (key: string): number | null => {
      const value = req.query[key];
      if (!value || typeof value !== "string") return null;

      const num = parseFloat(value);
      return isNaN(num) ? null : num;
    };

    if (req.query.skill) {
      query += " AND skills LIKE ?";
      params.push(`%${req.query.skill}%`);
    }

    if (req.query.location) {
      query += " AND location LIKE ?";
      params.push(`%${req.query.location}%`);
    }

    const minExp = getNumberValue("minExperience");
    const maxExp = getNumberValue("maxExperience");
    if (minExp !== null) {
      query += " AND experience_years >= ?";
      params.push(minExp);
    }
    if (maxExp !== null) {
      query += " AND experience_years <= ?";
      params.push(maxExp);
    }

    const noticePeriodFilter = getNumberValue("noticePeriod");
    if (noticePeriodFilter !== null) {
      query += " AND notice_period_days = ?";
      params.push(noticePeriodFilter);
    }

    const maxCtcFilter = getNumberValue("maxCTC");
    if (maxCtcFilter !== null) {
      query += " AND expected_ctc <= ?";
      params.push(maxCtcFilter);
    }

    if (req.query.readyForContract) {
      const contractValue = req.query.readyForContract as string;
      const isContractReady = ["true", "1", "yes"].includes(
        contractValue.toLowerCase()
      );
      query += " AND ready_for_contract = ?";
      params.push(isContractReady);
    }

    if (req.query.uploadDate) {
      query += " AND DATE(cv_upload_date) = ?";
      params.push(req.query.uploadDate as string);
    }

    query += " ORDER BY cv_upload_date DESC";

    const [rows] = await pool.query(query, params);
    res.status(200).send(rows);
  } catch (error: any) {
    console.error("Error fetching applications:", error);
    res
      .status(500)
      .send({ message: "Error fetching applications", error: error.message });
  }
};

import { Request, Response } from "express";
import pool from "../config/db";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import { parseResumeText } from "../services/parser.service";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3Client, BUCKET_NAME } from "../config/s3";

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

    const resume_filename = (req.file as any).key;
    const isContractReady = ["true", "1", true, "yes"].includes(
      ready_for_contract
    );

    // 1 HANDLE APPLICANT (Upsert) - ALWAYS RUNS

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

    // 2. HANDLE JOB APPLICATION (Link) - ONLY IF JOB ID EXISTS

    if (jobIdToApply) {
      const applicationSql = `
          INSERT INTO job_applications (job_id, applicant_id, status)
          VALUES (?, ?, 'APPLIED')
        `;

      try {
        await connection.query(applicationSql, [jobIdToApply, applicantId]);
      } catch (appError: any) {
        if (appError.code === "ER_DUP_ENTRY") {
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

    if (req.query.uploadDateFrom) {
      query += " AND DATE(cv_upload_date) >= ?";
      params.push(req.query.uploadDateFrom as string);
    }

    if (req.query.uploadDateTo) {
      query += " AND DATE(cv_upload_date) <= ?";
      params.push(req.query.uploadDateTo as string);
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

// api4 update applicants details
export const updateApplicant = async (req: Request, res: Response) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const applicantId = req.params.id;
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
    } = req.body;
    let updateSql = `update applicants set name=?, email=?, contact_no=?, skills=?, experience_years=?,
      current_ctc=?, expected_ctc=?, notice_period_days=?, ready_for_contract=?, location=?`;

    const params = [
      name,
      email,
      contact_no,
      skills,
      experience_years,
      current_ctc,
      expected_ctc,
      notice_period_days,
      ["true", "1", true, "yes"].includes(ready_for_contract),
      location,
    ];

    if (req.file) {
      const newFilename = req.file.filename;
      updateSql += `, resume_filename = ?, cv_upload_date = NOW()`;
      params.push(newFilename);

      // const [oldRows] = await connection.query('SELECT resume_filename FROM applicants WHERE id = ?', [applicantId]);
    }
    updateSql += `where id = ?`;
    params.push(applicantId);
    await connection.query(updateSql, params);
    await connection.commit();

    const [updatedRows] = await connection.query<RowDataPacket[]>(
      "SELECT * FROM applicants WHERE id = ?",
      [applicantId]
    );

    res.status(200).json({
      message: "Candidate updated successfully",
      candidate: updatedRows[0],
    });
  } catch (error: any) {
    await connection.rollback();
    console.error("Error updating applicant:", error);
    res
      .status(500)
      .send({ message: "Error updating candidate", error: error.message });
  } finally {
    connection.release();
  }
};

export const getResumeUrl = async (req: Request, res: Response) => {
  try {
    const applicantId = req.params.id;

    //  Get the S3 Key (filename) from the database
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT resume_filename FROM applicants WHERE id = ?",
      [applicantId]
    );

    if (rows.length === 0 || !rows[0].resume_filename) {
      return res.status(404).send({ message: "Resume not found" });
    }

    const s3Key = rows[0].resume_filename; // This should be "resumes/email-123.pdf"

    //  Generate a temporary Signed URL (valid for 15 minutes)
    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: s3Key,
    });

    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 900 }); // 900 seconds = 15 mins

    res.status(200).json({ url: signedUrl });
  } catch (error: any) {
    console.error("Error generating signed URL:", error);
    res.status(500).send({ message: "Error generating resume link" });
  }
};

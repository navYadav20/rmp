// backend/src/controllers/applicant.controller.ts
import { Request, Response } from "express";
import pool from "../config/db";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import { parseResumeText } from "../services/parser.service";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3Client, BUCKET_NAME } from "../config/s3";
import { sendApplicationConfirmation } from "../services/email.service";

// helper to sanitise inputs
const getSingleString = (val: any): string => {
  if (Array.isArray(val)) {
    return val.length > 0 ? String(val[0]) : "";
  }
  return val ? String(val) : "";
};

// api 1  parse resume and return data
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

// api 2 submit application
export const submitApplication = async (req: Request, res: Response) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // sanitize inputs
    const name = getSingleString(req.body.name);
    const email = getSingleString(req.body.email);
    const contact_no = getSingleString(req.body.contact_no);
    const location = getSingleString(req.body.location);

    const {
      dob,
      skills,
      experience_years,
      current_ctc,
      expected_ctc,
      currency,
      notice_period_days,
      ready_for_contract,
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

    const resume_filename = (req.file as any).key || req.file.filename;
    const isContractReady = ["true", "1", true, "yes"].includes(
      ready_for_contract,
    );

    // 1 HANDLE APPLICANT (Upsert) - ALWAYS RUNS

    // Check if applicant exists by Email OR Phone
    const checkSql = `SELECT id, email, contact_no FROM applicants WHERE email = ? OR contact_no = ?`;
    const [existingRows] = await connection.query<RowDataPacket[]>(checkSql, [
      email,
      contact_no,
    ]);

    let applicantId: number;

    const emailMatch = existingRows.find((row) => row.email === email);
    const phoneMatch = existingRows.find(
      (row) => row.contact_no === contact_no,
    );

    if (emailMatch) {
      // case A: User exists by Email. We will update this profile.
      applicantId = emailMatch.id;

      // security check- if they are also providing a phone number, ensure it doesn't belong to a different account
      if (phoneMatch && phoneMatch.id !== applicantId) {
        await connection.rollback();
        return res.status(400).json({
          message: "Contact number is already in used for another profile",
        });
      }

      const updateSql = `
        UPDATE applicants SET 
          name = ?, email = ?, contact_no = ?, dob = ?, skills = ?, experience_years = ?, 
          current_ctc = ?, expected_ctc = ?, currency = ?, notice_period_days = ?, 
          ready_for_contract = ?, location = ?, resume_filename = ?, cv_upload_date = UTC_TIMESTAMP()
        WHERE id = ?
      `;

      await connection.query(updateSql, [
        name,
        email,
        contact_no,
        dob,
        skills,
        experience_years,
        current_ctc,
        expected_ctc,
        currency,
        notice_period_days,
        isContractReady,
        location,
        resume_filename,
        applicantId,
      ]);
    } else if (phoneMatch) {
      // case B: Email is new, but phone number already exists on a different profile
      // we must not overwrite the existing user, return an error.
      await connection.rollback();
      return res.status(400).json({
        message:
          "This contact number is already registered with a different email address. Please use your registered email.",
      });
    } else {
      // case C: new applicant create a new profile
      const insertSql = `
        INSERT INTO applicants (
          name, email, contact_no, dob, skills, experience_years, current_ctc,
          expected_ctc, currency, notice_period_days, ready_for_contract, location, resume_filename
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const [result] = await connection.query<ResultSetHeader>(insertSql, [
        name,
        email,
        contact_no,
        dob,
        skills,
        experience_years,
        current_ctc,
        expected_ctc,
        currency,
        notice_period_days,
        isContractReady,
        location,
        resume_filename,
      ]);

      applicantId = result.insertId;

      // generate application No
      const updateAppNoSql = `
        UPDATE applicants 
        SET application_no = CONCAT(
            'APP-',
            DATE_FORMAT(cv_upload_date, '%Y%m%d'),
            '-',
            LPAD(id, 6, '0')
        )
        WHERE id = ?
      `;

      await connection.query(updateAppNoSql, [applicantId]);
    }

    // 2. HANDLE JOB APPLICATION (Link) - ONLY IF JOB ID EXISTS
    let jobTitle = null;
    let jobCode = null;
    if (jobIdToApply) {
      // get job title, job code for email
      const [jobRows] = await connection.query<RowDataPacket[]>(
        "SELECT title, job_code FROM jobs WHERE id = ?",
        [jobIdToApply],
      );
      if (jobRows.length > 0) {
        jobTitle = jobRows[0].title;
        jobCode = jobRows[0].job_code;
      }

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

      // send email
      const [appRows] = await pool.query<RowDataPacket[]>(
        "SELECT application_no FROM applicants WHERE id = ?",
        [applicantId],
      );

      const applicationNo = appRows[0]?.application_no || "N/A";

      sendApplicationConfirmation(
        email,
        name,
        applicationNo,
        jobTitle,
        jobCode,
      );
      res.status(201).send({ message: "Application submitted successfully!" });
    } else {
      await connection.commit();
      // send email without job title, job code
      const [appRows] = await pool.query<RowDataPacket[]>(
        "SELECT application_no FROM applicants WHERE id = ?",
        [applicantId],
      );
      const applicationNo = appRows[0]?.application_no || "N/A";
      sendApplicationConfirmation(email, name, applicationNo, null, null);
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

// api 3 get all applications  with filters - pagiantion
export const getApplications = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 15;
    const offset = (page - 1) * limit;

    let fromClause = "FROM applicants";
    let whereClause = "WHERE 1=1";
    const filterParams: (string | number | boolean)[] = [];

    // let query = "SELECT * FROM applicants WHERE 1=1";
    // const params: (string | number | boolean)[] = [];

    const getNumberValue = (key: string): number | null => {
      const value = req.query[key];
      if (value === undefined || value === null || value === "") return null;

      const num = parseFloat(value as string);
      return isNaN(num) ? null : num;
    };

    if (req.query.skill) {
      const skillsInput = req.query.skill as string;
      const skillsArray = skillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      if (skillsArray.length > 0) {
        const skillConditions = skillsArray
          .map(() => "skills LIKE ?")
          .join(" OR ");

        whereClause += ` AND (${skillConditions})`;

        // Add % wildcards for partial matching
        skillsArray.forEach((s) => filterParams.push(`%${s}%`));
      }
    }

    if (req.query.location) {
      whereClause += " AND location LIKE ?";
      filterParams.push(`%${req.query.location}%`);
    }

    const minExp = getNumberValue("minExperience");
    const maxExp = getNumberValue("maxExperience");
    // console.log(`[DEBUG] Filter Exp: min=${minExp}, max=${maxExp}`);
    const realTimeExpLogic = `(COALESCE(experience_years, 0) + (DATEDIFF(UTC_TIMESTAMP(), cv_upload_date) / 365.25))`;
    const fresherThreshold = 0.083;
    // CASE A: User selected "Fresher" (0 to 0)
    if (maxExp === 0 && (minExp === 0 || minExp === null)) {
      // console.log("[DEBUG] Applying fresher logic");
      whereClause += ` AND ${realTimeExpLogic} < ${fresherThreshold}`;
    }
    // CASE B: Range "0-1"
    else if (minExp === 0 && maxExp !== null && maxExp > 0) {
      // console.log("[DEBUG] applying 0-X logic");
      whereClause += ` AND ${realTimeExpLogic} >= ${fresherThreshold} AND ${realTimeExpLogic} <= ?`;
      filterParams.push(maxExp);
    }
    // CASE C: standard ranges (1-3)
    else {
      // console.log("[DEBUG] Applying Standard Range Logic");
      if (minExp !== null) {
        whereClause += ` AND ${realTimeExpLogic} >= ?`;
        filterParams.push(minExp);
      }
      if (maxExp !== null) {
        whereClause += ` AND ${realTimeExpLogic} <= ?`;
        filterParams.push(maxExp);
      }
    }

    const noticePeriodFilter = getNumberValue("noticePeriod");
    if (noticePeriodFilter !== null) {
      whereClause += " AND notice_period_days <= ?";
      filterParams.push(noticePeriodFilter);
    }

    const minCtcFilter = getNumberValue("minCTC");
    if (minCtcFilter !== null) {
      whereClause += " AND current_ctc >= ?";
      filterParams.push(minCtcFilter);
    }
    const maxCtcFilter = getNumberValue("maxCTC");
    if (maxCtcFilter !== null) {
      whereClause += " AND expected_ctc <= ?";
      filterParams.push(maxCtcFilter);
    }
    if (req.query.readyForContract) {
      const contractValue = req.query.readyForContract as string;
      const isContractReady = ["true", "1", "yes"].includes(
        contractValue.toLowerCase(),
      );
      whereClause += " AND ready_for_contract = ?";
      filterParams.push(isContractReady);
    }

    if (req.query.uploadDateFrom) {
      whereClause += " AND DATE(cv_upload_date) >= ?";
      filterParams.push(req.query.uploadDateFrom as string);
    }

    if (req.query.uploadDateTo) {
      whereClause += " AND DATE(cv_upload_date) <= ?";
      filterParams.push(req.query.uploadDateTo as string);
    }

    // Application No filter
    if (req.query.application_no) {
      const application_noInput = req.query.application_no as string;
      const application_noArray = application_noInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      if (application_noArray.length > 0) {
        const application_noConditions = application_noArray
          .map(() => "application_no LIKE ?")
          .join(" OR ");

        whereClause += ` AND (${application_noConditions})`;
        // Add % wildcards for partial matching
        application_noArray.forEach((s) => filterParams.push(`%${s}%`));
      }
    }

    // job code filter
    if (req.query.job_code) {
      const jobCodeInput = req.query.job_code as string;
      const jobCodeArray = jobCodeInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      if (jobCodeArray.length > 0) {
        fromClause = `
          FROM applicants
          INNER JOIN job_applications ON applicants.id = job_applications.applicant_id
          INNER JOIN jobs ON job_applications.job_id = jobs.id
        `;

        const jobCodeConditions = jobCodeArray
          .map(() => "jobs.job_code LIKE ?")
          .join(" OR ");
        whereClause += ` AND (${jobCodeConditions})`;

        jobCodeArray.forEach((s) => filterParams.push(`%${s}%`));
      }
    }

    const countSql = `SELECT COUNT(DISTINCT applicants.id) as total ${fromClause} ${whereClause}`;
    const [countRows] = await pool.query<RowDataPacket[]>(
      countSql,
      filterParams,
    );
    const total = countRows[0].total;

    // data query (paginated results)
    const dataSql = `
      SELECT DISTINCT applicants.* ${fromClause} 
      ${whereClause} 
      ORDER BY applicants.cv_upload_date DESC 
      LIMIT ? OFFSET ?
    `;
    const dataParams = [...filterParams, limit, offset];

    const [rows] = await pool.query(dataSql, dataParams);

    // Send Response
    res.status(200).json({
      data: rows,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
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
    const name = getSingleString(req.body.name);
    const email = getSingleString(req.body.email);
    const contact_no = getSingleString(req.body.contact_no);
    const location = getSingleString(req.body.location);
    const {
      skills,
      experience_years,
      current_ctc,
      expected_ctc,
      notice_period_days,
      ready_for_contract,
      currency,
      dob,
    } = req.body;
    let updateSql = `update applicants set name=?, email=?, contact_no=?, dob=?, skills=?, experience_years=?,
      current_ctc=?, expected_ctc=?, currency=?, notice_period_days=?, ready_for_contract=?, location=?, cv_upload_date = UTC_TIMESTAMP()`;

    const params = [
      name,
      email,
      contact_no,
      dob,
      skills,
      experience_years,
      current_ctc,
      expected_ctc,
      currency,
      notice_period_days,
      ["true", "1", true, "yes"].includes(ready_for_contract),
      location,
    ];

    if (req.file) {
      const newFilename = (req.file as any).key || req.file.filename;
      updateSql += `, resume_filename = ?`;
      params.push(newFilename);

      // const [oldRows] = await connection.query('SELECT resume_filename FROM applicants WHERE id = ?', [applicantId]);
    }
    updateSql += `where id = ?`;
    params.push(applicantId);
    await connection.query(updateSql, params);
    await connection.commit();

    const [updatedRows] = await connection.query<RowDataPacket[]>(
      "SELECT * FROM applicants WHERE id = ?",
      [applicantId],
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

// api5 get secure resume URL
export const getResumeUrl = async (req: Request, res: Response) => {
  try {
    const applicantId = req.params.id;
    const isDownload = req.query.download === "true";

    //  get the S3 Key (filename) from the database
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT resume_filename FROM applicants WHERE id = ?",
      [applicantId],
    );

    if (rows.length === 0 || !rows[0].resume_filename) {
      return res.status(404).send({ message: "Resume not found" });
    }

    const s3Key = rows[0].resume_filename; //  "resumes/email-123.pdf"

    //  Generate a temporary Signed URL (valid for 15 minutes)
    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: s3Key,
      ResponseContentDisposition: isDownload ? "attachment" : "inline",
    });

    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 900 }); // 900 sec

    res.status(200).json({ url: signedUrl });
  } catch (error: any) {
    console.error("Error generating signed URL:", error);
    res.status(500).send({ message: "Error generating resume link" });
  }
};

// helper to parse experience strings
// converts "1 yr, 6 mo" -> 1.5, "5 mo" -> 0.41, "3" -> 3
const parseExperienceString = (expInput: string): number => {
  if (!expInput) return 0;

  // if already a number, return it
  if (typeof expInput === "number") return expInput;

  const str = expInput.toString().toLowerCase().trim();

  if (str === "fresher" || str === "") return 0;

  const hasYearLabel = str.includes("yr") || str.includes("year");
  const hasMonthLabel = str.includes("mo") || str.includes("month");

  if (!hasYearLabel && !hasMonthLabel) {
    return parseFloat(str) || 0;
  }

  let years = 0;
  let months = 0;

  const yearMatch = str.match(/(\d+(\.\d+)?)\s*(?:yrs?|years?)/);
  if (yearMatch) {
    years = parseFloat(yearMatch[1]);
  }

  const monthMatch = str.match(/(\d+(\.\d+)?)\s*(?:mos?|months?)/);
  if (monthMatch) {
    months = parseFloat(monthMatch[1]);
  }

  // calculate total years (months / 12)
  return years + months / 12;
};

// api6 bulk import applicants
export const bulkImportApplicants = async (req: Request, res: Response) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const candidates = req.body.candidates;

    if (!Array.isArray(candidates) || candidates.length === 0) {
      return res.status(400).send({ message: "No candidates data provided." });
    }

    let successCount = 0;
    let errorCount = 0;

    for (const candidate of candidates) {
      try {
        const email = candidate.email;
        const contact_no = candidate.mobile; // map frontend 'mobile' to backend 'contact_no'

        // skip invalid rows
        if (!email) continue;

        const checkSql = `SELECT id, email, contact_no FROM applicants WHERE email = ? OR contact_no = ?`;
        const [existingRows] = await connection.query<RowDataPacket[]>(
          checkSql,
          [email, contact_no],
        );

        const emailMatch = existingRows.find((row) => row.email === email);
        const phoneMatch = existingRows.find(
          (row) => row.contact_no === contact_no,
        );

        const skills = Array.isArray(candidate.keySkills)
          ? candidate.keySkills.join(", ")
          : candidate.keySkills;
        const isContractReady = ["true", "1", true, "yes"].includes(
          String(candidate.contractRole).toLowerCase(),
        );

        const exp = parseExperienceString(candidate.totalExperience);
        const notice = parseInt(candidate.noticePeriod) || 0;
        const curCtc = parseFloat(candidate.currentCTC) || 0;
        const expCtc = parseFloat(candidate.expectedCTC) || 0;

        if (emailMatch) {
          // CASE A: user exists by email. update them
          const id = emailMatch.id;

          // if excel has a phone number that belongs to a different ID, skip this row.
          if (phoneMatch && phoneMatch.id !== id) {
            console.warn(
              `[Bulk Import] Skipped ${email}: Phone ${contact_no} belongs to another user.`,
            );
            errorCount++;
            continue;
          }

          const updateSql = `
                UPDATE applicants SET 
                name=?, contact_no=?, dob=?, skills=?, experience_years=?, 
                current_ctc=?, expected_ctc=?, notice_period_days=?, 
                ready_for_contract=?, location=?, cv_upload_date=UTC_TIMESTAMP()
                WHERE id=?
            `;
          await connection.query(updateSql, [
            candidate.name,
            contact_no,
            candidate.dob,
            skills,
            exp,
            curCtc,
            expCtc,
            notice,
            isContractReady,
            candidate.location,
            id,
          ]);
          successCount++;
        } else if (phoneMatch) {
          // CASE B: email is new, but Phone exists on someone else's account
          // skip this row
          console.warn(
            `[Bulk Import] Skipped ${email}: Phone ${contact_no} already taken.`,
          );
          errorCount++;
          continue;
        } else {
          // CASE C: new candidate (unique Email & unique phone)
          const insertSql = `
                INSERT INTO applicants (
                name, email, contact_no, dob, skills, experience_years, 
                current_ctc, expected_ctc, notice_period_days, 
                ready_for_contract, location, resume_filename
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
            `;
          await connection.query(insertSql, [
            candidate.name,
            email,
            contact_no,
            candidate.dob,
            skills,
            exp,
            curCtc,
            expCtc,
            notice,
            isContractReady,
            candidate.location,
          ]);
          successCount++;
        }
      } catch (err) {
        console.error("Error importing row:", err);
        errorCount++;
      }
    }

    await connection.commit();
    res.status(200).json({
      message: `Import completed. Success: ${successCount}, Failed: ${errorCount}`,
      successCount,
    });
  } catch (error: any) {
    await connection.rollback();
    console.error("Import error:", error);
    res
      .status(500)
      .send({ message: "Error during import", error: error.message });
  } finally {
    connection.release();
  }
};

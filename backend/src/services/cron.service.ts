import cron from "node-cron";
import pool from "../config/db";
import { RowDataPacket } from "mysql2";
import { sendBirthdayWish } from "./email.service";

export const startCronJobs = () => {
  // Run every minute: "*/1 * * * *"
  cron.schedule("*/1 * * * *", async () => {
    try {
      const [result] = await pool.query(
        "UPDATE users SET otp_code = NULL, otp_expires_at = NULL WHERE otp_expires_at < UTC_TIMESTAMP()",
      );

      // log only if something was cleaned up to avoid spamming console
      if ((result as any).affectedRows > 0) {
        console.log(
          `[Cron]: Cleaned up ${(result as any).affectedRows} expired OTPs.`,
        );
      }
    } catch (error) {
      console.error("[Cron]: Error cleaning up OTPs:", error);
    }
  });

  // b'day email (every day at 09:00 AM)
  cron.schedule("0 9 * * *", async () => {
    console.log("[Cron]: Checking for birthdays today...");
    try {
      const sql = `
        SELECT name, email, dob 
        FROM applicants 
        WHERE MONTH(dob) = MONTH(NOW()) 
        AND DAY(dob) = DAY(NOW())
      `;

      const [rows] = await pool.query<RowDataPacket[]>(sql);

      if (rows.length > 0) {
        console.log(
          `[Cron]: Found ${rows.length} birthdays! Sending emails...`,
        );

        await Promise.all(
          rows.map((candidate) =>
            sendBirthdayWish(candidate.email, candidate.name),
          ),
        );

        console.log(
          `[Cron]: Successfully processed ${rows.length} birthday emails.`,
        );
      } else {
        console.log("[Cron]: No birthdays found for today.");
      }
    } catch (error) {
      console.error("[Cron]: Error processing birthday emails:", error);
    }
  });

  console.log(
    "[Cron]: Jobs started (OTP cleanup: 1min, Birthday Check: Daily 9am).",
  );
};

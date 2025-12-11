import cron from "node-cron";
import pool from "../config/db";

export const startCronJobs = () => {
  // Run every minute: "*/1 * * * *"
  cron.schedule("*/1 * * * *", async () => {
    try {
      const [result] = await pool.query(
        "UPDATE users SET otp_code = NULL, otp_expires_at = NULL WHERE otp_expires_at < NOW()"
      );
      
      // log only if something was cleaned up to avoid spamming console
      if ((result as any).affectedRows > 0) {
        console.log(`[Cron]: Cleaned up ${(result as any).affectedRows} expired OTPs.`);
      }
    } catch (error) {
      console.error("[Cron]: Error cleaning up OTPs:", error);
    }
  });
  
  console.log("[Cron]: Cleanup job started (running every minute).");
};
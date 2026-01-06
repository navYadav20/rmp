// backend/src/services/email.service.ts
import { transporter, mailOptions } from "../config/mail";

export const sendApplicationConfirmation = async (
  toEmail: string,
  candidateName: string,
  applicationNo: string,
  jobTitle: string | null = null,
  jobCode: string | null = null
) => {
  const subject = jobTitle
    ? `Application Received - Axim Recruitment (${applicationNo})`
    : `Registration Successful - Axim Recruitment (${applicationNo})`;

  // HTML template
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #4f46e5; padding: 20px; text-align: center;">
        <h2 style="color: #ffffff; margin: 0;">Application Received</h2>
      </div>
      
      <div style="padding: 20px; background-color: #ffffff;">
        <p style="color: #333; font-size: 16px;">Dear <strong>${candidateName}</strong>,</p>
        
        <p style="color: #555; line-height: 1.6;">
          Thank you for applying with us. We have successfully received your application details.
        </p>

        <div style="background-color: #f9fafb; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #4f46e5;">
          <p style="margin: 5px 0; font-size: 14px; color: #555;">
            <strong>Application No:</strong> <span style="color: #111;">${applicationNo}</span>
          </p>
        ${
          jobTitle
            ? `<p style="margin: 5px 0; font-size: 14px; color: #555;">
                   <strong>Position Applied For:</strong> <span style="color: #111;">${jobTitle}</span>
                 </p>`
            : ""
        }

          ${
            jobCode
              ? `<p style="margin: 5px 0; font-size: 14px; color: #555;">
                   <strong>Job Code:</strong> <span style="color: #111;">${jobCode}</span>
                 </p>`
              : ""
          }
        </div>

        <p style="color: #555; line-height: 1.6;">
          Our recruitment team will review your profile. If your skills and experience match our requirements, we will contact you for the next steps.
        </p>
        
        <p style="color: #555; margin-top: 30px;">Best Regards,<br><strong>Axim Recruitment Team</strong></p>
      </div>
      
      <div style="background-color: #f3f4f6; padding: 15px; text-align: center; font-size: 12px; color: #888;">
        &copy; ${new Date().getFullYear()} Axim Recruitment. All rights reserved.
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: mailOptions.from,
      to: toEmail,
      subject: subject,
      html: htmlContent,
    });
    console.log(`Confirmation email sent to ${toEmail}`);
  } catch (error) {
    console.error("Error sending confirmation email:", error);
  }
};

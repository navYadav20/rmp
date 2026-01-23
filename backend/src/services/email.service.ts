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
      
      <div style="background-color: #ffffff; padding: 20px; text-align: center; border-bottom: 1px solid #f0f0f0;">
        <img
          width="60"
          height="50"
          src="https://aximdigitech.com/wp-content/uploads/2025/10/Digitech-1-e1760853971818.png"
          alt="Axim Digitech logo"
          style="vertical-align: middle; margin-right: 10px;"
        />
        <img
          width="135"
          height="75"
          src="https://aximdigitech.com/wp-content/uploads/2025/10/Digitech-1-1.png"
          alt="Axim Digitech"
          style="vertical-align: middle;"
        />
      </div>

      <div style="background-color: #3e3b76ff; padding: 20px; text-align: center;">
        <h2 style="color: #ffffff; margin: 0;">Application Received</h2>
      </div>
      
      <div style="padding: 20px; background-color: #ffffff;">
        <p style="color: #333; font-size: 16px;"><strong>Dear Job-seeker,</strong></p>
        
        <p style="color: #555; line-height: 1.6;">
          We thank you for your application. We have successfully received your application details.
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
          We shall review the same & keep you posted. In case if need more details do write back to us, Also please refer your friends seeking jobs in IT & Non-IT Skills.
        </p>
        
        <p style="color: #555; margin-top: 30px;">Thanks & Regards,</p>
        <p style="color: #555; margin-top: 20px;"><strong>Team HR<br>Axim Digitech<br>B’lore, Mumbai, Pune</strong></p>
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

// b'day email trigger
export const sendBirthdayWish = async (
  toEmail: string,
  candidateName: string
) => {
  const rawFirstName = candidateName.trim().split(" ")[0];
  const firstName = rawFirstName.charAt(0).toUpperCase() + rawFirstName.slice(1);

  const subject = `Happy Birthday, ${firstName}! 🎂 - Best Wishes from Axim Recruitment`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
      
      <div style="background-color: #ffffff; padding: 20px; text-align: center; border-bottom: 1px solid #f0f0f0;">
        <img
          width="55"
          height="33"
          src="https://aximdigitech.com/wp-content/uploads/2025/10/Digitech-1-e1760853971818.png"
          alt="Axim Digitech logo"
          style="vertical-align: middle; margin-right: 10px;"
        />
        <img
          width="135"
          height="75"
          src="https://aximdigitech.com/wp-content/uploads/2025/10/Digitech-1-1.png"
          alt="Axim Digitech"
          style="vertical-align: middle;"
        />
      </div>

      <div style="background-color: #3e3b76ff; padding: 30px 20px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Happy Birthday! 🎉</h1>
      </div>
      
      <div style="padding: 30px; background-color: #ffffff;">
        <p style="color: #333; font-size: 18px;"><strong>Dear ${firstName},</strong></p>
        
        <p style="color: #555; line-height: 1.6; font-size: 16px;">
          Wishing you a fantastic birthday filled with joy, laughter, and success! 
          <br><br>
          May this year bring you new opportunities and great achievements in your career and personal life.
        </p>

        <div style="text-align: center; margin: 30px 0;">
           <p style="font-size: 16px; color: #4f46e5; font-weight: bold;">Have a wonderful day!</p>
        </div>

        <p style="color: #555; margin-top: 30px;">Warm Regards,</p>
        <p style="color: #555; margin-top: 20px;"><strong>Team HR<br>Axim Digitech<br>B’lore, Mumbai, Pune</strong></p>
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
    console.log(`Birthday wish sent to ${toEmail}`);
  } catch (error) {
    console.error("Error sending birthday email:", error);
  }
};

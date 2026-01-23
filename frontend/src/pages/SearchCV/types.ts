// frontend/src/pages/SearchCV/types.ts
import { format as dfFormat } from "date-fns";

export interface Candidate {
  id: string;
  name: string;
  email: string;
  mobile: string;
  keySkills: string[];
  location: string;
  totalExperience: string;
  noticePeriod: string;
  currentCTC: string;
  expectedCTC: string;
  contractRole: string;
  cvUploadDate: Date;
  resume_filename?: string;
  currency?: string;
  dob?: Date;
}

export type Filters = {
  skill: string;
  location: string;
  experience: string;
  noticePeriod: string;
  minCTC: string;
  maxCTC: string;
  contractRole: string;
  uploadDateFrom?: Date;
  uploadDateTo?: Date;
  application_no?: string;
  job_code?: string;
};

export const FILE_BASE_URL = "http://localhost:5000/uploads/";

export const mapApiDataToCandidate = (apiData: any): Candidate => {
  return {
    id: apiData.id,
    name: apiData.name,
    email: apiData.email,
    mobile: apiData.contact_no,
    keySkills: apiData.skills
      ? apiData.skills.split(",").map((s: string) => s.trim())
      : [],
    location: apiData.location,
    totalExperience: apiData.experience_years,
    noticePeriod: apiData.notice_period_days,
    currentCTC: apiData.current_ctc,
    expectedCTC: apiData.expected_ctc,
    contractRole: apiData.ready_for_contract ? "yes" : "no",
    cvUploadDate: new Date(apiData.cv_upload_date),
    resume_filename: apiData.resume_filename,
    currency: apiData.currency,
    dob: apiData.dob ? new Date(apiData.dob) : undefined,
  };
};

export const formatExperience = (
  yearsMonths: string | number,
  uploadDateInput?: Date | string
): string => {
  // Get the Base Experience
  // Example: 2.5 years from DB
  const val = Number(yearsMonths);
  let baseMonths = 0;

  if (!isNaN(val) && val > 0) {
    // Convert e.g., 2.25 years -> 27 months
    baseMonths = Math.round(val * 12);
  }

  // Calculate Time Passed since Upload
  let extraMonths = 0;
  if (uploadDateInput) {
    const uploadDate = new Date(uploadDateInput);
    const now = new Date();

    // specific check to ensure valid date
    if (!isNaN(uploadDate.getTime())) {
      // Logic: (Year Diff * 12) + Month Diff
      extraMonths = (now.getFullYear() - uploadDate.getFullYear()) * 12;
      extraMonths += now.getMonth() - uploadDate.getMonth();

      if (now.getDate() < uploadDate.getDate()) {
        extraMonths--;
      }
    }
  }

  //  Combine Base + Extra
  const totalMonths = baseMonths + (extraMonths > 0 ? extraMonths : 0);

  if (totalMonths <= 0) return "Fresher";

  //  Convert back to "X yr, Y mo"
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  const yearPart = years > 0 ? `${years} yr` : "";
  const monthPart = months > 0 ? `${months} mo` : "";

  if (yearPart && monthPart) return `${yearPart}, ${monthPart}`;
  if (yearPart) return yearPart;
  if (monthPart) return monthPart;

  return "Fresher";
};

export const formatNoticePeriod = (days: string | number): string => {
  const num = parseInt(String(days), 10);
  if (isNaN(num)) return "N/A";
  if (num === 0) return "Immediate";
  return `${num} days`;
};

export const formatDate = (d: Date) => dfFormat(d, "MMM dd, yyyy");

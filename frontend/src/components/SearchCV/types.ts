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
  };
};

export const formatExperience = (yearsMonths: string | number): string => {
  if (yearsMonths === undefined || yearsMonths === null) return "N/A";

  const str = Number(yearsMonths).toFixed(2);

  const parts = str.split(".");
  const years = parseInt(parts[0], 10);

  let months = parseInt(parts[1], 10);

  if (months >= 12 && months % 10 === 0) {
    months = months / 10;
  }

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

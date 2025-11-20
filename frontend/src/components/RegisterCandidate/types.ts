export interface JobSeekerFormData {
  name: string;
  mobile: string;
  email: string;
  keySkills: string[];
  location: string;
  totalExperience: string;
  noticePeriod: string;
  currentCTC: string;
  expectedCTC: string;
  contractRole: string;
}

export interface JobDetails {
  id: number;
  title: string;
  job_code: string;
}

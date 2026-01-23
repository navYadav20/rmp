export interface JobSeekerFormData {
  name: string;
  mobile: string;
  email: string;
  dob: string;
  keySkills: string[];
  location: string;
  totalExperience: string;
  noticePeriod: string;
  currentCTC: string;
  expectedCTC: string;
  currency: string;
  contractRole: string;
}

export interface JobDetails {
  id: number;
  title: string;
  job_code: string;
  currency: string;
  short_description?: string;
  description?: string;
  employment_type?: string;
  location_city?: string;
  location_state?: string;
  location_country?: string;
  is_remote_allowed?: boolean;
  min_experience?: number;
  max_experience?: number;
  min_ctc?: number;
  max_ctc?: number;
  skills?: string[];
  responsibilities?: string;
  qualifications?: string;
  perks?: string;
}

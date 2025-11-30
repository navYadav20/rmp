export interface Job {
  id?: number;
  title: string;
  job_code: string;
  short_description: string;
  description: string;

  employment_type: string;
  seniority_level: string;
  category: string;

  min_experience: number;
  max_experience: number;

  min_ctc: number;
  max_ctc: number;
  currency: string;

  location_city: string;
  location_state: string;
  location_country: string;
  is_remote_allowed: number | boolean;

  skills: string[];
  tags: string[];

  responsibilities: string;
  qualifications: string;
  perks: string;

  apply_link?: string;
  contact_email: string;
  contact_phone: string;

  is_published: number | boolean; // 1 = active 0 = draft
  publish_date?: string;
  expiry_date?: string;

  created_by?: string;
  created_at?: string;
  updated_by?: string;
  updated_at?: string;
}

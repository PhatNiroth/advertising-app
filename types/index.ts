export type UserRole = 'seeker' | 'employer';

export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  role: UserRole;
  phone?: string;
  location?: string;
  bio?: string;
  skills?: string[];
  cv_url?: string;
  created_at: string;
}

export interface Company {
  id: string;
  user_id: string;
  name: string;
  logo_url?: string;
  description?: string;
  website?: string;
  location: string;
  industry: string;
  size?: string;
  created_at: string;
}

export interface Job {
  id: string;
  company_id: string;
  title: string;
  description: string;
  requirements: string;
  salary_min?: number;
  salary_max?: number;
  salary_currency: string;
  job_type: 'full_time' | 'part_time' | 'contract' | 'internship' | 'remote';
  category: string;
  location: string;
  deadline: string;
  is_active: boolean;
  views: number;
  created_at: string;
  company?: Company;
}

export interface Application {
  id: string;
  job_id: string;
  user_id: string;
  cover_letter?: string;
  cv_url?: string;
  status: 'pending' | 'viewed' | 'shortlisted' | 'rejected' | 'accepted';
  created_at: string;
  job?: Job;
  user?: User;
}

export interface SavedJob {
  id: string;
  user_id: string;
  job_id: string;
  created_at: string;
  job?: Job;
}

export const JOB_CATEGORIES = [
  'Information Technology',
  'Finance & Banking',
  'Marketing',
  'Sales',
  'Engineering',
  'Healthcare',
  'Education',
  'Hospitality',
  'Construction',
  'NGO / Non-Profit',
  'Government',
  'Media & Creative',
  'Legal',
  'Administrative',
  'Other',
];

export const JOB_TYPES = [
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
  { value: 'remote', label: 'Remote' },
];

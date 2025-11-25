import React, { useState } from 'react';
import { JobList, Job } from './JobList';
import { JobForm } from './JobForm';
import { JobDetails } from './JobDetails';

// Mock data for demonstration
const mockJobs: Job[] = [
  {
    id: 1,
    title: 'Senior React Developer',
    job_code: 'JOB-001',
    short_description: 'Looking for an experienced React developer to join our frontend team.',
    description: 'We are seeking a talented Senior React Developer to build amazing user experiences. You will work with a talented team of engineers to deliver high-quality web applications.',
    employment_type: 'Full-time',
    seniority_level: 'Senior',
    category: 'IT',
    min_experience: 5,
    max_experience: 8,
    min_ctc: 15,
    max_ctc: 25,
    currency: 'INR',
    location_city: 'Bangalore',
    location_state: 'Karnataka',
    location_country: 'India',
    is_remote_allowed: true,
    skills: ['React', 'TypeScript', 'Node.js', 'Redux', 'GraphQL'],
    tags: ['Urgent', 'Remote'],
    responsibilities: '• Develop and maintain React-based web applications\n• Collaborate with design and backend teams\n• Write clean, maintainable code\n• Mentor junior developers',
    qualifications: '• 5+ years of React experience\n• Strong TypeScript skills\n• Experience with Redux or similar state management\n• Excellent problem-solving abilities',
    perks: '• Health insurance\n• Flexible working hours\n• Learning budget\n• Stock options',
    apply_link: 'https://company.com/apply/react-senior',
    contact_email: 'hr@company.com',
    contact_phone: '+91 9876543210',
    is_published: true,
    publish_date: '2024-01-15T00:00:00Z',
    expiry_date: '2024-03-15T00:00:00Z',
    created_by: 'admin@company.com',
    created_at: '2024-01-10T10:30:00Z',
    updated_at: '2024-01-15T14:20:00Z',
    updated_by: 'hr@company.com',
  },
  {
    id: 2,
    title: 'Full Stack Developer',
    job_code: 'JOB-002',
    short_description: 'Join our team as a Full Stack Developer working on cutting-edge projects.',
    description: 'We need a versatile Full Stack Developer who can handle both frontend and backend development.',
    employment_type: 'Full-time',
    seniority_level: 'Mid-Level',
    category: 'IT',
    min_experience: 3,
    max_experience: 6,
    min_ctc: 12,
    max_ctc: 18,
    currency: 'INR',
    location_city: 'Mumbai',
    location_state: 'Maharashtra',
    location_country: 'India',
    is_remote_allowed: false,
    skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Express'],
    tags: ['Full-time'],
    responsibilities: '• Build scalable web applications\n• Design and implement APIs\n• Database design and optimization\n• Code reviews',
    qualifications: '• 3+ years of full stack development\n• Strong JavaScript fundamentals\n• Experience with databases\n• Team player',
    perks: '• Health and life insurance\n• Gym membership\n• Team outings',
    contact_email: 'jobs@company.com',
    is_published: true,
    publish_date: '2024-01-20T00:00:00Z',
    created_by: 'admin@company.com',
    created_at: '2024-01-18T09:00:00Z',
    updated_at: '2024-01-20T11:00:00Z',
  },
  {
    id: 3,
    title: 'DevOps Engineer',
    job_code: 'JOB-003',
    short_description: 'Experienced DevOps engineer needed for cloud infrastructure management.',
    employment_type: 'Contract',
    seniority_level: 'Senior',
    category: 'IT',
    min_experience: 4,
    max_experience: 7,
    min_ctc: 18,
    max_ctc: 28,
    currency: 'INR',
    location_city: 'Pune',
    location_state: 'Maharashtra',
    location_country: 'India',
    is_remote_allowed: true,
    skills: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Terraform'],
    tags: ['Contract', 'Remote'],
    is_published: false,
    created_by: 'admin@company.com',
    created_at: '2024-01-22T15:30:00Z',
    updated_at: '2024-01-22T15:30:00Z',
  },
];

type ViewMode = 'list' | 'add' | 'edit' | 'details';

export function Jobs() {
  const [jobs, setJobs] = useState<Job[]>(mockJobs);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  const handleAdd = () => {
    setSelectedJob(null);
    setViewMode('add');
  };

  const handleEdit = (job: Job) => {
    setSelectedJob(job);
    setViewMode('edit');
  };

  const handleView = (job: Job) => {
    setSelectedJob(job);
    setViewMode('details');
  };

  const handleSave = (jobData: Omit<Job, 'id' | 'created_at' | 'updated_at'> & { id?: number }) => {
    if (jobData.id) {
      // Edit existing job
      setJobs(jobs.map(job => 
        job.id === jobData.id 
          ? { 
              ...jobData, 
              id: job.id,
              created_at: job.created_at,
              updated_at: new Date().toISOString() 
            } as Job
          : job
      ));
    } else {
      // Add new job
      const newJob: Job = {
        ...jobData,
        id: Math.max(...jobs.map(j => j.id), 0) + 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      } as Job;
      setJobs([...jobs, newJob]);
    }
    setViewMode('list');
    setSelectedJob(null);
  };

  const handleDelete = (id: number) => {
    setJobs(jobs.filter(job => job.id !== id));
  };

  const handleCancel = () => {
    setViewMode('list');
    setSelectedJob(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {viewMode === 'list' && (
          <JobList
            jobs={jobs}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onAdd={handleAdd}
            onView={handleView}
          />
        )}

        {(viewMode === 'add' || viewMode === 'edit') && (
          <JobForm
            job={selectedJob}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        )}

        {viewMode === 'details' && selectedJob && (
          <JobDetails
            job={selectedJob}
            onClose={handleCancel}
            onEdit={handleEdit}
          />
        )}
      </div>
    </div>
  );
}

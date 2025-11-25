import React, { useState } from 'react';
import { Search, Plus, Edit2, Trash2, Eye, MapPin, Briefcase, Clock, DollarSign } from 'lucide-react';

export interface Job {
  id: number;
  title: string;
  job_code?: string;
  short_description?: string;
  description?: string;
  employment_type?: string;
  seniority_level?: string;
  category?: string;
  min_experience?: number;
  max_experience?: number;
  min_ctc?: number;
  max_ctc?: number;
  currency?: string;
  location_city?: string;
  location_state?: string;
  location_country?: string;
  is_remote_allowed: boolean;
  skills?: string[];
  tags?: string[];
  responsibilities?: string;
  qualifications?: string;
  perks?: string;
  apply_link?: string;
  contact_email?: string;
  contact_phone?: string;
  is_published: boolean;
  publish_date?: string;
  expiry_date?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  updated_by?: string;
}

interface JobListProps {
  jobs: Job[];
  onEdit: (job: Job) => void;
  onDelete: (id: number) => void;
  onAdd: () => void;
  onView: (job: Job) => void;
}

export function JobList({ jobs, onEdit, onDelete, onAdd, onView }: JobListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterPublished, setFilterPublished] = useState('all');

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = !searchTerm || 
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.job_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location_city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.skills?.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = !filterCategory || job.category === filterCategory;
    const matchesType = !filterType || job.employment_type === filterType;
    const matchesPublished = filterPublished === 'all' || 
      (filterPublished === 'published' && job.is_published) ||
      (filterPublished === 'draft' && !job.is_published);

    return matchesSearch && matchesCategory && matchesType && matchesPublished;
  });

  const categories = Array.from(new Set(jobs.map(j => j.category).filter(Boolean)));
  const types = Array.from(new Set(jobs.map(j => j.employment_type).filter(Boolean)));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1>Job Postings</h1>
          <p className="text-gray-600 mt-1">{filteredJobs.length} total jobs</p>
        </div>
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add New Job
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search jobs, skills, location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="">All Types</option>
            {types.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>

          <select
            value={filterPublished}
            onChange={(e) => setFilterPublished(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Jobs Grid */}
      <div className="grid grid-cols-1 gap-4">
        {filteredJobs.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No jobs found</p>
            <button
              onClick={onAdd}
              className="mt-4 text-indigo-600 hover:text-indigo-700"
            >
              Create your first job posting
            </button>
          </div>
        ) : (
          filteredJobs.map(job => (
            <div
              key={job.id}
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="truncate">{job.title}</h3>
                        {job.job_code && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-sm">
                            {job.job_code}
                          </span>
                        )}
                        {job.is_published ? (
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">
                            Published
                          </span>
                        ) : (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-sm">
                            Draft
                          </span>
                        )}
                      </div>
                      {job.short_description && (
                        <p className="text-gray-600 text-sm line-clamp-2">
                          {job.short_description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                    {job.location_city && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span>
                          {job.location_city}
                          {job.is_remote_allowed && ' (Remote OK)'}
                        </span>
                      </div>
                    )}
                    {job.employment_type && (
                      <div className="flex items-center gap-1">
                        <Briefcase className="w-4 h-4" />
                        <span>{job.employment_type}</span>
                      </div>
                    )}
                    {(job.min_experience !== undefined || job.max_experience !== undefined) && (
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>
                          {job.min_experience !== undefined && job.max_experience !== undefined
                            ? `${job.min_experience}-${job.max_experience} yrs`
                            : job.min_experience !== undefined
                            ? `${job.min_experience}+ yrs`
                            : `Up to ${job.max_experience} yrs`}
                        </span>
                      </div>
                    )}
                    {(job.min_ctc !== undefined || job.max_ctc !== undefined) && (
                      <div className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        <span>
                          {job.min_ctc !== undefined && job.max_ctc !== undefined
                            ? `${job.currency || 'INR'} ${job.min_ctc}L - ${job.max_ctc}L`
                            : job.min_ctc !== undefined
                            ? `${job.currency || 'INR'} ${job.min_ctc}L+`
                            : `Up to ${job.currency || 'INR'} ${job.max_ctc}L`}
                        </span>
                      </div>
                    )}
                  </div>

                  {job.skills && job.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {job.skills.slice(0, 5).map((skill, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-indigo-50 text-indigo-700 rounded text-sm"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.skills.length > 5 && (
                        <span className="px-2 py-1 bg-gray-50 text-gray-600 rounded text-sm">
                          +{job.skills.length - 5} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onView(job)}
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    title="View Details"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => onEdit(job)}
                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    title="Edit Job"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Are you sure you want to delete "${job.title}"?`)) {
                        onDelete(job.id);
                      }
                    }}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete Job"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

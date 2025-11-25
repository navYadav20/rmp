import React, { useState, useEffect } from 'react';
import { X, Plus, Calendar } from 'lucide-react';
import { Job } from './JobList';

interface JobFormProps {
  job?: Job | null;
  onSave: (job: Omit<Job, 'id' | 'created_at' | 'updated_at'> & { id?: number }) => void;
  onCancel: () => void;
}

export function JobForm({ job, onSave, onCancel }: JobFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    job_code: '',
    short_description: '',
    description: '',
    employment_type: '',
    seniority_level: '',
    category: '',
    min_experience: '',
    max_experience: '',
    min_ctc: '',
    max_ctc: '',
    currency: 'INR',
    location_city: '',
    location_state: '',
    location_country: 'India',
    is_remote_allowed: false,
    skills: [] as string[],
    tags: [] as string[],
    responsibilities: '',
    qualifications: '',
    perks: '',
    apply_link: '',
    contact_email: '',
    contact_phone: '',
    is_published: false,
    publish_date: '',
    expiry_date: '',
    created_by: '',
    updated_by: '',
  });

  const [skillInput, setSkillInput] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (job) {
      setFormData({
        title: job.title || '',
        job_code: job.job_code || '',
        short_description: job.short_description || '',
        description: job.description || '',
        employment_type: job.employment_type || '',
        seniority_level: job.seniority_level || '',
        category: job.category || '',
        min_experience: job.min_experience?.toString() || '',
        max_experience: job.max_experience?.toString() || '',
        min_ctc: job.min_ctc?.toString() || '',
        max_ctc: job.max_ctc?.toString() || '',
        currency: job.currency || 'INR',
        location_city: job.location_city || '',
        location_state: job.location_state || '',
        location_country: job.location_country || 'India',
        is_remote_allowed: job.is_remote_allowed || false,
        skills: job.skills || [],
        tags: job.tags || [],
        responsibilities: job.responsibilities || '',
        qualifications: job.qualifications || '',
        perks: job.perks || '',
        apply_link: job.apply_link || '',
        contact_email: job.contact_email || '',
        contact_phone: job.contact_phone || '',
        is_published: job.is_published || false,
        publish_date: job.publish_date ? job.publish_date.split('T')[0] : '',
        expiry_date: job.expiry_date ? job.expiry_date.split('T')[0] : '',
        created_by: job.created_by || '',
        updated_by: job.updated_by || '',
      });
    }
  }, [job]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()]
      }));
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill)
    }));
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Job title is required';
    }

    if (formData.contact_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contact_email)) {
      newErrors.contact_email = 'Invalid email format';
    }

    if (formData.min_experience && formData.max_experience) {
      if (parseFloat(formData.min_experience) > parseFloat(formData.max_experience)) {
        newErrors.max_experience = 'Max experience must be greater than min';
      }
    }

    if (formData.min_ctc && formData.max_ctc) {
      if (parseFloat(formData.min_ctc) > parseFloat(formData.max_ctc)) {
        newErrors.max_ctc = 'Max CTC must be greater than min';
      }
    }

    if (formData.publish_date && formData.expiry_date) {
      if (new Date(formData.publish_date) > new Date(formData.expiry_date)) {
        newErrors.expiry_date = 'Expiry date must be after publish date';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }

    const jobData = {
      ...(job?.id && { id: job.id }),
      title: formData.title,
      job_code: formData.job_code || undefined,
      short_description: formData.short_description || undefined,
      description: formData.description || undefined,
      employment_type: formData.employment_type || undefined,
      seniority_level: formData.seniority_level || undefined,
      category: formData.category || undefined,
      min_experience: formData.min_experience ? parseFloat(formData.min_experience) : undefined,
      max_experience: formData.max_experience ? parseFloat(formData.max_experience) : undefined,
      min_ctc: formData.min_ctc ? parseFloat(formData.min_ctc) : undefined,
      max_ctc: formData.max_ctc ? parseFloat(formData.max_ctc) : undefined,
      currency: formData.currency,
      location_city: formData.location_city || undefined,
      location_state: formData.location_state || undefined,
      location_country: formData.location_country,
      is_remote_allowed: formData.is_remote_allowed,
      skills: formData.skills.length > 0 ? formData.skills : undefined,
      tags: formData.tags.length > 0 ? formData.tags : undefined,
      responsibilities: formData.responsibilities || undefined,
      qualifications: formData.qualifications || undefined,
      perks: formData.perks || undefined,
      apply_link: formData.apply_link || undefined,
      contact_email: formData.contact_email || undefined,
      contact_phone: formData.contact_phone || undefined,
      is_published: formData.is_published,
      publish_date: formData.publish_date || undefined,
      expiry_date: formData.expiry_date || undefined,
      created_by: formData.created_by || undefined,
      updated_by: formData.updated_by || undefined,
    };

    onSave(jobData);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1>{job ? 'Edit Job Posting' : 'Create Job Posting'}</h1>
          <p className="text-gray-600 mt-1">
            {job ? 'Update job posting details' : 'Fill in the details to create a new job posting'}
          </p>
        </div>
        <button
          onClick={onCancel}
          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          title="Cancel"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block mb-2">
                Job Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                  errors.title ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="e.g. Senior React Developer"
              />
              {errors.title && (
                <p className="text-red-500 text-sm mt-1">{errors.title}</p>
              )}
            </div>

            <div>
              <label className="block mb-2">Job Code</label>
              <input
                type="text"
                name="job_code"
                value={formData.job_code}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="e.g. JOB-001"
              />
            </div>

            <div>
              <label className="block mb-2">Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Select Category</option>
                <option value="IT">IT</option>
                <option value="Non-IT">Non-IT</option>
                <option value="Management">Management</option>
                <option value="Sales">Sales</option>
                <option value="Marketing">Marketing</option>
                <option value="HR">HR</option>
                <option value="Finance">Finance</option>
                <option value="Operations">Operations</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block mb-2">Short Description</label>
              <textarea
                name="short_description"
                value={formData.short_description}
                onChange={handleChange}
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Brief summary of the role"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block mb-2">Full Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Detailed job description"
              />
            </div>
          </div>
        </div>

        {/* Role & Type */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="mb-4">Role & Type</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-2">Employment Type</label>
              <select
                name="employment_type"
                value={formData.employment_type}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Select Type</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Temporary">Temporary</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            <div>
              <label className="block mb-2">Seniority Level</label>
              <select
                name="seniority_level"
                value={formData.seniority_level}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Select Level</option>
                <option value="Intern">Intern</option>
                <option value="Entry Level">Entry Level</option>
                <option value="Junior">Junior</option>
                <option value="Mid-Level">Mid-Level</option>
                <option value="Senior">Senior</option>
                <option value="Lead">Lead</option>
                <option value="Manager">Manager</option>
                <option value="Director">Director</option>
                <option value="Executive">Executive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Experience & Compensation */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="mb-4">Experience & Compensation</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-2">Min Experience (years)</label>
              <input
                type="number"
                name="min_experience"
                value={formData.min_experience}
                onChange={handleChange}
                step="0.01"
                min="0"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block mb-2">Max Experience (years)</label>
              <input
                type="number"
                name="max_experience"
                value={formData.max_experience}
                onChange={handleChange}
                step="0.01"
                min="0"
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                  errors.max_experience ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="10.00"
              />
              {errors.max_experience && (
                <p className="text-red-500 text-sm mt-1">{errors.max_experience}</p>
              )}
            </div>

            <div>
              <label className="block mb-2">Min CTC (Lakhs)</label>
              <input
                type="number"
                name="min_ctc"
                value={formData.min_ctc}
                onChange={handleChange}
                step="0.01"
                min="0"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block mb-2">Max CTC (Lakhs)</label>
              <input
                type="number"
                name="max_ctc"
                value={formData.max_ctc}
                onChange={handleChange}
                step="0.01"
                min="0"
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                  errors.max_ctc ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="20.00"
              />
              {errors.max_ctc && (
                <p className="text-red-500 text-sm mt-1">{errors.max_ctc}</p>
              )}
            </div>

            <div>
              <label className="block mb-2">Currency</label>
              <select
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="INR">INR</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="mb-4">Location</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-2">City</label>
              <input
                type="text"
                name="location_city"
                value={formData.location_city}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="e.g. Bangalore"
              />
            </div>

            <div>
              <label className="block mb-2">State</label>
              <input
                type="text"
                name="location_state"
                value={formData.location_state}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="e.g. Karnataka"
              />
            </div>

            <div>
              <label className="block mb-2">Country</label>
              <input
                type="text"
                name="location_country"
                value={formData.location_country}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="India"
              />
            </div>

            <div className="flex items-center">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="is_remote_allowed"
                  checked={formData.is_remote_allowed}
                  onChange={handleChange}
                  className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <span className="ml-2">Remote work allowed</span>
              </label>
            </div>
          </div>
        </div>

        {/* Skills & Tags */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="mb-4">Skills & Tags</h2>
          <div className="space-y-4">
            <div>
              <label className="block mb-2">Required Skills</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="e.g. React, Node.js"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="hover:text-indigo-900"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="block mb-2">Tags</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="e.g. Urgent, Remote"
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-lg"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="hover:text-gray-900"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Additional Information */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="mb-4">Additional Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block mb-2">Responsibilities</label>
              <textarea
                name="responsibilities"
                value={formData.responsibilities}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Key responsibilities..."
              />
            </div>

            <div>
              <label className="block mb-2">Qualifications</label>
              <textarea
                name="qualifications"
                value={formData.qualifications}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Required qualifications..."
              />
            </div>

            <div>
              <label className="block mb-2">Perks & Benefits</label>
              <textarea
                name="perks"
                value={formData.perks}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Benefits offered..."
              />
            </div>
          </div>
        </div>

        {/* Contact & Apply */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="mb-4">Contact & Application</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block mb-2">Apply Link</label>
              <input
                type="url"
                name="apply_link"
                value={formData.apply_link}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="https://..."
              />
            </div>

            <div>
              <label className="block mb-2">Contact Email</label>
              <input
                type="email"
                name="contact_email"
                value={formData.contact_email}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                  errors.contact_email ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="hr@company.com"
              />
              {errors.contact_email && (
                <p className="text-red-500 text-sm mt-1">{errors.contact_email}</p>
              )}
            </div>

            <div>
              <label className="block mb-2">Contact Phone</label>
              <input
                type="tel"
                name="contact_phone"
                value={formData.contact_phone}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="+91 9876543210"
              />
            </div>
          </div>
        </div>

        {/* Publishing */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="mb-4">Publishing</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="is_published"
                  checked={formData.is_published}
                  onChange={handleChange}
                  className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <span className="ml-2">Publish this job posting</span>
              </label>
            </div>

            <div>
              <label className="block mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Publish Date
              </label>
              <input
                type="date"
                name="publish_date"
                value={formData.publish_date}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Expiry Date
              </label>
              <input
                type="date"
                name="expiry_date"
                value={formData.expiry_date}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                  errors.expiry_date ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.expiry_date && (
                <p className="text-red-500 text-sm mt-1">{errors.expiry_date}</p>
              )}
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            {job ? 'Update Job' : 'Create Job'}
          </button>
        </div>
      </form>
    </div>
  );
}

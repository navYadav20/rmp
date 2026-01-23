import React, { useState, useEffect } from "react";
import {
  X,
  Plus,
  Calendar,
  Loader2,
  ChevronsUpDown,
  IndianRupee,
  DollarSign,
} from "lucide-react";
import { Job } from "./types";
import api from "../../api";
import { toast } from "sonner";
import { useAuth } from "../../auth/AuthContext";
import { SkillsSelector } from "../../components/SkillsSelector";
import { EducationSelector } from "../../components/EducationSelector";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { formatWithCommas, numberToText } from "../../utils/currencyFormatter";

interface JobFormProps {
  job?: Job | null;
  onSave: () => void;
  onCancel: () => void;
}

// Helper to format Date object to YYYY-MM-DD string
const toInputDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

//  timezone & format
const formatDateForInput = (dateString: string) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";
  return toInputDate(date);
};

export function JobForm({ job, onSave, onCancel }: JobFormProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tagInput, setTagInput] = useState("");
  const today = new Date();
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(today.getDate() + 30);

  // state for form data
  const [formData, setFormData] = useState({
    title: "",
    // job_code: "",
    short_description: "",
    description: "",
    employment_type: "",
    seniority_level: "",
    category: "",
    min_experience: "",
    max_experience: "",
    min_ctc: "",
    max_ctc: "",
    currency: "INR",
    location_city: "",
    location_state: "",
    location_country: "India",
    is_remote_allowed: false,
    skills: [] as string[],
    tags: [] as string[],
    responsibilities: "",
    qualifications: [] as string[],
    perks: "",
    apply_link: "",
    contact_email: "",
    contact_phone: "",
    is_published: false,
    publish_date: toInputDate(today),
    expiry_date: toInputDate(thirtyDaysFromNow),
    created_by: "",
  });

  useEffect(() => {
    if (job) {
      setFormData({
        ...formData,
        title: job.title || "",
        // job_code: job.job_code || "",
        short_description: job.short_description || "",
        description: job.description || "",
        employment_type: job.employment_type || "",
        seniority_level: job.seniority_level || "",
        category: job.category || "",
        min_experience: job.min_experience?.toString() || "",
        max_experience: job.max_experience?.toString() || "",
        min_ctc: job.min_ctc?.toString() || "",
        max_ctc: job.max_ctc?.toString() || "",
        currency: job.currency || "INR",
        location_city: job.location_city || "",
        location_state: job.location_state || "",
        location_country: job.location_country || "India",
        is_remote_allowed: Boolean(job.is_remote_allowed),
        skills: Array.isArray(job.skills) ? job.skills : [],
        tags: Array.isArray(job.tags) ? job.tags : [],
        responsibilities: job.responsibilities || "",
        qualifications: job.qualifications
          ? job.qualifications.split(",").map((s) => s.trim()) // "B.Tech, MCA" -> ["B.Tech", "MCA"]
          : [],
        perks: job.perks || "",
        apply_link: job.apply_link || "",
        contact_email: job.contact_email || "",
        contact_phone: job.contact_phone || "",
        is_published: Boolean(job.is_published),
        publish_date: job.publish_date
          ? formatDateForInput(job.publish_date)
          : "",
        expiry_date: job.expiry_date ? formatDateForInput(job.expiry_date) : "",
        created_by: job.created_by || "",
      });
    }
  }, [job]);

  // //  handlers for skills
  // const addSkill = () => {
  //   if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
  //     setFormData((prev) => ({
  //       ...prev,
  //       skills: [...prev.skills, skillInput.trim()],
  //     }));
  //     setSkillInput("");
  //   }
  // };

  // const removeSkill = (skillToRemove: string) => {
  //   setFormData((prev) => ({
  //     ...prev,
  //     skills: prev.skills.filter((skill) => skill !== skillToRemove),
  //   }));
  // };

  // handlers for tags
  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // CTC inputs to handle masking logic
  const handleCTCChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const rawValue = value.replace(/[^0-9]/g, "");

    if (rawValue.length > 8) return;

    setFormData((prev) => ({
      ...prev,
      [name]: rawValue,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // required fields validation
  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = "Job title is required";
    // if (!formData.job_code.trim()) newErrors.job_code = "Job code is required";
    if (!formData.category.trim()) newErrors.category = "Category is required";
    if (!formData.short_description.trim())
      newErrors.short_description = "Short description is required";
    if (!formData.employment_type.trim())
      newErrors.employment_type = "Employment type is required";
    if (!formData.seniority_level.trim())
      newErrors.seniority_level = "Seniority level is required";
    if (!formData.description.trim())
      newErrors.description = "Description is required";
    if (!formData.min_experience.trim())
      newErrors.min_experience = "Min experience is required";
    if (!formData.max_experience.trim())
      newErrors.max_experience = "Max experience is required";
    if (formData.min_experience && formData.max_experience) {
      if (
        parseFloat(formData.min_experience) >
        parseFloat(formData.max_experience)
      ) {
        newErrors.max_experience = "Max experience must be greater than min";
      }
    }
    if (formData.min_ctc && formData.max_ctc) {
      if (parseFloat(formData.min_ctc) > parseFloat(formData.max_ctc)) {
        newErrors.max_ctc = "Max CTC must be greater than min";
      }
    }

    if (!formData.location_city.trim())
      newErrors.location_city = "City is required";
    if (formData.skills.length === 0) {
      newErrors.skills = "At least one skill is required";
    }
    if (!formData.responsibilities.trim())
      newErrors.responsibilities = "Responsibilities are required";
    if (formData.qualifications.length === 0)
      newErrors.qualifications = "Qualification is required";
    // if (!formData.apply_link.trim())
    //   newErrors.apply_link = "Apply link is required";

    if (!formData.publish_date) {
      newErrors.publish_date = "Publish date is required";
    }
    if (!formData.expiry_date) {
      newErrors.expiry_date = "Expiry date is required";
    }

    //  expiry > publish date
    if (formData.publish_date && formData.expiry_date) {
      const pub = new Date(formData.publish_date);
      const exp = new Date(formData.expiry_date);
      if (exp <= pub) {
        newErrors.expiry_date = "Expiry date must be after publish date";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fill in all required fields");
      return;
    }
    setLoading(true);

    // construct user signature: "Name (Role)"
    const userRole = user?.role
      ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
      : "";
    const userSignature = user
      ? `${user.name} (${userRole})`
      : "Unknown System User";

    //  payload for post/put API
    const payload = {
      ...formData,
      skills: formData.skills,
      tags: formData.tags,

      min_experience: formData.min_experience
        ? parseFloat(formData.min_experience)
        : null,
      max_experience: formData.max_experience
        ? parseFloat(formData.max_experience)
        : null,
      min_ctc: formData.min_ctc ? parseFloat(formData.min_ctc) : null,
      max_ctc: formData.max_ctc ? parseFloat(formData.max_ctc) : null,
      ...(job?.id
        ? { updated_by: userSignature }
        : { created_by: userSignature }),
      qualifications: formData.qualifications.join(", "),
    };

    try {
      if (job?.id) {
        await api.put(`/jobs/${job.id}`, payload);
        toast.success("Job updated successfully");
      } else {
        await api.post("/jobs", payload);
        toast.success("Job created successfully");
      }
      onSave();
    } catch (error: any) {
      console.error("Submit error:", error);
      toast.error(error.response?.data?.message || "Failed to save job");
    } finally {
      setLoading(false);
    }
  };

  // placeholder based on currency
  const getCTCPlaceholder = (type: "min" | "max") => {
    if (formData.currency === "USD") {
      return type === "min" ? "e.g. 40,000" : "e.g. 90,000";
    }
    return type === "min" ? "e.g. 3,00,000" : "e.g. 10,00,000";
  };

  return (
    <Card>
      <div className="space-y-6">
        {/* Header */}
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>
                {job ? "Edit Job Posting" : "Create Job Posting"}
              </CardTitle>
              <CardDescription>
                {job
                  ? "Update job posting details"
                  : "Fill in the details to create a new job posting"}
              </CardDescription>
            </div>
            <Button onClick={onCancel} title="Cancel">
              <X className="w-6 h-6" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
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
                      errors.title ? "border-red-500" : "border-gray-300"
                    }`}
                    placeholder="e.g. Senior React Developer"
                  />
                  {errors.title && (
                    <p className="text-red-500 text-sm mt-1">{errors.title}</p>
                  )}
                </div>

                {/* <div>
                  <label className="block mb-2">
                    Job Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="job_code"
                    value={formData.job_code}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.job_code ? "border-red-500" : "border-gray-300"
                    }`}
                    placeholder="e.g.  ENG-2024-001"
                  />
                  {errors.job_code && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.job_code}
                    </p>
                  )}
                </div> */}

                <div>
                  <label className="block mb-2">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.category ? "border-red-500" : "border-gray-300"
                    }`}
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
                  {errors.category && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.category}
                    </p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-2">
                    Short Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="short_description"
                    value={formData.short_description}
                    onChange={handleChange}
                    rows={2}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.short_description
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                    placeholder="Brief summary of the role"
                  />
                  {errors.short_description && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.short_description}
                    </p>
                  )}
                </div>

                <div className="md:col-span-2">
                  {/* Full description ->candidate’s Profile */}
                  <label className="block mb-2">
                    Candidate's Profile <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.description ? "border-red-500" : "border-gray-300"
                    }`}
                    placeholder="Detailed job description..."
                  />
                  {errors.description && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.description}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Role & Type */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold mb-4">Role & Type</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2">
                    Employment Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="employment_type"
                    value={formData.employment_type}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.employment_type
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                  >
                    <option value="">Select Type</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Temporary">Temporary</option>
                    <option value="Internship">Internship</option>
                  </select>
                  {errors.employment_type && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.employment_type}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block mb-2">
                    Seniority Level <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="seniority_level"
                    value={formData.seniority_level}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.seniority_level
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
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
                  {errors.seniority_level && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.seniority_level}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Experience & Compensation */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold mb-4">
                Experience & Compensation
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2">
                    Min Experience (years){" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="min_experience"
                    value={formData.min_experience}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.min_experience
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                    placeholder="0.00"
                  />
                  {errors.min_experience && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.min_experience}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block mb-2">
                    Max Experience (years){" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="max_experience"
                    value={formData.max_experience}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.max_experience
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                    placeholder="10.00"
                  />
                  {errors.max_experience && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.max_experience}
                    </p>
                  )}
                </div>

                {/* Currency Selection */}
                <div>
                  <label className="block mb-2">Currency</label>
                  <select
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    {/* <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option> */}
                  </select>
                </div>

                {/* Min CTC */}
                <div>
                  <label className="block mb-2">Min CTC</label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {formData.currency === "USD" ? (
                        <DollarSign className="w-4 h-4" />
                      ) : (
                        <IndianRupee className="w-4 h-4" />
                      )}
                    </div>
                    <input
                      type="text"
                      name="min_ctc"
                      value={formatWithCommas(
                        formData.min_ctc,
                        formData.currency
                      )}
                      onChange={handleCTCChange}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder={getCTCPlaceholder("min")}
                    />
                  </div>
                  {formData.min_ctc && (
                    <p className="text-xs text-green-600 mt-1 font-medium pl-1">
                      {numberToText(formData.min_ctc, formData.currency)}
                    </p>
                  )}
                </div>

                {/*Max CTC*/}
                <div>
                  <label className="block mb-2">Max CTC</label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {formData.currency === "USD" ? (
                        <DollarSign className="w-4 h-4" />
                      ) : (
                        <IndianRupee className="w-4 h-4" />
                      )}
                    </div>
                    <input
                      type="text"
                      name="max_ctc"
                      value={formatWithCommas(
                        formData.max_ctc,
                        formData.currency
                      )}
                      onChange={handleCTCChange}
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                        errors.max_ctc ? "border-red-500" : "border-gray-300"
                      }`}
                      placeholder={getCTCPlaceholder("max")}
                    />
                  </div>
                  {formData.max_ctc && (
                    <p className="text-xs text-green-600 mt-1 font-medium pl-1">
                      {numberToText(formData.max_ctc, formData.currency)}
                    </p>
                  )}
                  {errors.max_ctc && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.max_ctc}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold mb-4">Location</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="location_city"
                    value={formData.location_city}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.location_city
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                    placeholder="e.g. Bangalore"
                  />
                  {errors.location_city && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.location_city}
                    </p>
                  )}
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
                    <span className="ml-2 ">Remote work allowed</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Skills & Tags */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold mb-4">Skills & Tags</h2>
              <div className="space-y-4">
                <div>
                  <label className="block mb-2">
                    Required Skills <span className="text-red-500">*</span>
                  </label>

                  <SkillsSelector
                    value={formData.skills}
                    onChange={(newSkills) =>
                      setFormData((prev) => ({ ...prev, skills: newSkills }))
                    }
                  />

                  {errors.skills && (
                    <p className="text-red-500 text-sm mt-1">{errors.skills}</p>
                  )}
                </div>

                {/* Tags Input */}
                <div>
                  <label className="block mb-2">Tags</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) =>
                        e.key === "Enter" && (e.preventDefault(), addTag())
                      }
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="e.g. Urgent, Remote"
                    />
                    <Button type="button" onClick={addTag}>
                      <Plus className="w-5 h-5" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm"
                      >
                        {tag}
                        <Button type="button" onClick={() => removeTag(tag)}>
                          <X className="w-4 h-4" />
                        </Button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Additional information */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold mb-4">
                Additional Information
              </h2>
              {/* Responsibilities -> Job Profile */}
              <div className="space-y-4">
                <div>
                  <label className="block mb-2">
                    Job Profile <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="responsibilities"
                    value={formData.responsibilities}
                    onChange={handleChange}
                    rows={4}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.responsibilities
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                    placeholder="Key responsibilities..."
                  />
                  {errors.responsibilities && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.responsibilities}
                    </p>
                  )}
                </div>

                {/* Education Selector */}
                <div>
                  <label className="block mb-2">
                    Education <span className="text-red-500">*</span>
                  </label>

                  <EducationSelector
                    value={formData.qualifications}
                    onChange={(newEdu) =>
                      setFormData((prev) => ({
                        ...prev,
                        qualifications: newEdu,
                      }))
                    }
                  />

                  {errors.qualifications && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.qualifications}
                    </p>
                  )}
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

            {/* Contact & Application */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold mb-4">
                Contact & Application
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* <div className="md:col-span-2">
              <label className="block mb-2">
                Apply Link <span className="text-red-500">*</span>
              </label>
              <input
                type="url"
                name="apply_link"
                value={formData.apply_link}
                onChange={handleChange}
                className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                  errors.apply_link ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="https://..."
              />
              {errors.apply_link && (
                <p className="text-red-500 text-sm mt-1">{errors.apply_link}</p>
              )}
            </div> */}

                <div>
                  <label className="block mb-2">Contact Email</label>
                  <input
                    type="email"
                    name="contact_email"
                    value={formData.contact_email}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.contact_email
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                    placeholder="hr@company.com"
                  />
                  {errors.contact_email && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.contact_email}
                    </p>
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

            {/* Status & Publishing */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold mb-4">
                Status & Publishing
              </h2>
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
                    Publish Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="publish_date"
                    value={formData.publish_date}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.publish_date ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.publish_date && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.publish_date}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block mb-2">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    Expiry Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="expiry_date"
                    value={formData.expiry_date}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.expiry_date ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.expiry_date && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.expiry_date}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end gap-3">
              <Button type="button" onClick={onCancel}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                ) : (
                  <Plus className="w-5 h-5 mr-2" />
                )}
                {job ? "Update Job" : "Create Job"}
              </Button>
            </div>
          </form>
        </CardContent>
      </div>
    </Card>
  );
}

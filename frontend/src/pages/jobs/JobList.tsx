// frontend/src/pages/jobs/JobList.tsx
import React, { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  MapPin,
  Briefcase,
  Clock,
  DollarSign,
  Copy,
  Check,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import api from "../../api";
import { Job, isJobActive } from "./types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../components/ui/alert-dialog";
import { useCopyJobLink } from "./hook/CopyJobLink";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { useNavigate } from "react-router-dom";

interface JobListProps {
  onEdit: (job: Job) => void;
  onAdd: () => void;
  onView: (job: Job) => void;
}

export function JobList({ onEdit, onAdd, onView }: JobListProps) {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterPublished, setFilterPublished] = useState("all");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);
  const { copyLink, copiedId } = useCopyJobLink();

  const truncateTitle = (title: string) => {
    const limit = 65;
    return title.length > limit ? title.substring(0, limit) + "..." : title;
  };

  //  fetch jobs from backend
  const fetchJobs = async () => {
    setLoading(true);
    try {
      // fetch all jobs
      // alternatively, pass params to the API like `/jobs?search=${searchTerm}`
      const response = await api.get("/jobs");
      setJobs(response.data);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      toast.error("Failed to load jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const openDeleteDialog = (job: Job) => {
    setJobToDelete(job);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteJob = async () => {
    if (!jobToDelete || !jobToDelete.id) return;

    try {
      await api.delete(`/jobs/${jobToDelete.id}`);
      toast.success("Job deleted successfully");
      setJobs(jobs.filter((j) => j.id !== jobToDelete.id));
    } catch (error) {
      console.error("Delete error", error);
      toast.error("Failed to delete job");
    } finally {
      setIsDeleteDialogOpen(false);
      setJobToDelete(null);
    }
  };

  // filtering logic
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      !searchTerm ||
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.job_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location_city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (job.skills &&
        Array.isArray(job.skills) &&
        job.skills.some((skill) =>
          skill.toLowerCase().includes(searchTerm.toLowerCase())
        ));

    const matchesCategory = !filterCategory || job.category === filterCategory;
    const matchesType = !filterType || job.employment_type === filterType;

    const isPublished = Boolean(job.is_published);
    const matchesPublished =
      filterPublished === "all" ||
      (filterPublished === "published" && isPublished) ||
      (filterPublished === "draft" && !isPublished);

    return matchesSearch && matchesCategory && matchesType && matchesPublished;
  });

  const categories = Array.from(
    new Set(jobs.map((j) => j.category).filter(Boolean))
  );
  const types = Array.from(
    new Set(jobs.map((j) => j.employment_type).filter(Boolean))
  );

  return (
    <div className="space-y-6">
      <Card>
        {/* Header */}
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="w-6 h-6" />
                Job Postings
              </CardTitle>
              <p className="text-gray-600 mt-1">
                {loading ? "Loading..." : `${filteredJobs.length} total jobs`}
              </p>
            </div>
            <Button onClick={onAdd}>
              <Plus className="w-5 h-5" />
              Add New Job
            </Button>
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
                {categories.map((cat) => (
                  <option key={cat} value={cat as string}>
                    {cat}
                  </option>
                ))}
              </select>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">All Types</option>
                {types.map((type) => (
                  <option key={type} value={type as string}>
                    {type}
                  </option>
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
        </CardHeader>
        <CardContent>
          {/* Jobs Grid */}
          <div className="grid grid-cols-1 gap-4">
            {filteredJobs.length === 0 ? (
              <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">
                  {loading ? "Loading jobs..." : "No jobs found"}
                </p>
                {!loading && (
                  <button
                    onClick={onAdd}
                    className="mt-4 text-indigo-600 hover:text-indigo-700"
                  >
                    Create your first job posting
                  </button>
                )}
              </div>
            ) : (
              filteredJobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="truncate font-medium text-lg text-gray-900" title={job.title}>
                              {truncateTitle(job.title)}
                            </h3>
                            {job.job_code && (
                              <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-medium">
                                {job.job_code}
                              </span>
                            )}
                            {Boolean(job.is_published) ? (
                              <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                                Published
                              </span>
                            ) : (
                              <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-medium">
                                Draft
                              </span>
                            )}
                            {isJobActive(job) ? (
                              <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                                Active
                              </span>
                            ) : (
                              <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-medium">
                                Inactive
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

                      <div className="flex flex-wrap gap-4 text-sm text-gray-00 mb-3">
                        {job.location_city && (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            <span>
                              {job.location_city}
                              {Boolean(job.is_remote_allowed) && " (Remote OK)"}
                            </span>
                          </div>
                        )}
                        {job.employment_type && (
                          <div className="flex items-center gap-1">
                            <Briefcase className="w-4 h-4" />
                            <span>{job.employment_type}</span>
                          </div>
                        )}
                        {(job.min_experience !== undefined ||
                          job.max_experience !== undefined) && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>
                              {job.min_experience !== undefined &&
                              job.max_experience !== undefined
                                ? `${job.min_experience}-${job.max_experience} yrs`
                                : job.min_experience !== undefined
                                ? `${job.min_experience}+ yrs`
                                : `Up to ${job.max_experience} yrs`}
                            </span>
                          </div>
                        )}
                        {(job.min_ctc !== undefined ||
                          job.max_ctc !== undefined) && (
                          <div className="flex items-center gap-1">
                            {/* <DollarSign className="w-4 h-4" /> */}
                            <span>
                              {job.min_ctc !== undefined &&
                              job.max_ctc !== undefined
                                ? `${job.currency || "INR"} ${job.min_ctc} - ${
                                    job.max_ctc
                                  }`
                                : job.min_ctc !== undefined
                                ? `${job.currency || "INR"} ${job.min_ctc}+`
                                : `Up to ${job.currency || "INR"} ${
                                    job.max_ctc
                                  }`}
                            </span>
                          </div>
                        )}
                      </div>

                      {job.skills &&
                        Array.isArray(job.skills) &&
                        job.skills.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {job.skills.slice(0, 5).map((skill, index) => (
                              <span
                                key={index}
                                className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium"
                              >
                                {skill}
                              </span>
                            ))}
                            {job.skills.length > 5 && (
                              <span className="px-2.5 py-0.5 bg-gray-50 text-gray-600 rounded-full text-sm font-medium">
                                +{job.skills.length - 5} more
                              </span>
                            )}
                          </div>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                      {job.job_code && (
                        <Button
                          size="sm"
                          variant="outline"
                          // className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          onClick={() => {
                            navigate(`/search-cvs?job_code=${job.job_code}`);
                          }}
                          title="View Applicants"
                        >
                          <Users className="w-5 h-5 mr-2" />
                          {job.applicant_count || 0} Applicants
                        </Button>
                      )}
                      {isJobActive(job) && Boolean(job.is_published) && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyLink(job.id!)}
                          // className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Copy Job Link"
                        >
                          {copiedId === job.id ? (
                            <Check className="w-5 h-5 text-green-600" />
                          ) : (
                            <Copy className="w-5 h-5" />
                          )}
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onView(job)}
                        // className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-5 h-5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onEdit(job)}
                        // className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Edit Job"
                      >
                        <Edit className="w-5 h-5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openDeleteDialog(job)}
                        // className="p-2 text-black-600 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Delete Job"
                      >
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the job posting{" "}
              <strong>{jobToDelete?.title}</strong> ({jobToDelete?.job_code}).
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setJobToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteJob}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete Job
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
// export { Job };

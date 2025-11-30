import React, { useState } from "react";
import { JobList } from "./JobList";
import { JobForm } from "./JobForm";
import { JobDetails } from "./JobDetails";
import { Job } from "./types";

type ViewMode = "list" | "add" | "edit" | "details";

export function Jobs() {
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  const handleAdd = () => {
    setSelectedJob(null);
    setViewMode("add");
  };

  const handleEdit = (job: Job) => {
    setSelectedJob(job);
    setViewMode("edit");
  };

  const handleView = (job: Job) => {
    setSelectedJob(job);
    setViewMode("details");
  };

  const handleSave = () => {
    setViewMode("list");
    setSelectedJob(null);
  };

  // const handleDelete = (id: number) => {
  //   setJobs(jobs.filter((job) => job.id !== id));
  // };

  const handleCancel = () => {
    setViewMode("list");
    setSelectedJob(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {viewMode === "list" && (
          <JobList onAdd={handleAdd} onEdit={handleEdit} onView={handleView} />
        )}

        {(viewMode === "add" || viewMode === "edit") && (
          <JobForm
            job={selectedJob}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        )}

        {viewMode === "details" && selectedJob && (
          <JobDetails
            job={selectedJob}
            onClose={handleCancel}
            onEdit={(job) => {
              setSelectedJob(job);
              setViewMode("edit");
            }}
          />
        )}
      </div>
    </div>
  );
}

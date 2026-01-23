import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Badge } from "../../components/ui/badge";
import { MapPin, Briefcase, Banknote, Globe } from "lucide-react";
import { JobDetails } from "../RegisterCandidate/types";

interface JobDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  job: JobDetails | null;
}

export function JobDetailsModal({
  open,
  onOpenChange,
  job,
}: JobDetailsModalProps) {
  if (!job) return null;

  // Helper to safely parse skills
  let parsedSkills: string[] = [];
  try {
    if (Array.isArray(job.skills)) {
      parsedSkills = job.skills;
    } else if (typeof job.skills === "string") {
      parsedSkills = JSON.parse(job.skills);
    }
  } catch (e) {
    parsedSkills = typeof job.skills === "string" ? [job.skills] : [];
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl w-[95vw] max-h-[90vh] overflow-hidden flex flex-col p-0 top-[50%] translate-y-[-50%] ">
        {/* Header: shrink-0 ensures it never squishes when content is long */}
        <DialogHeader className="px-6 pt-4 pb-5 border-b bg-gray-50/50 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogTitle className="text-xl font-medium text-gray-900">
                {job.title}
              </DialogTitle>
              <div className="flex items-center gap-2 mt-2 mb-2">
                {job.job_code && (
                  <Badge variant="outline" className="text-xs">
                    {job.job_code}
                  </Badge>
                )}
                <Badge
                  variant="secondary"
                  className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                >
                  {job.employment_type || "Full-time"}
                </Badge>
              </div>
            </div>
          </div>
        </DialogHeader>

        {/* Content Body*/}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="space-y-6">
            {/* Meta Grid (Icons) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
              <div className="flex items-center gap-3 text-sm text-gray-700">
                <div className="p-2 bg-white rounded-md shadow-sm shrink-0">
                  <MapPin className="w-4 h-4 text-gray-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-500 font-medium uppercase">
                    Location
                  </p>
                  <p className="font-medium truncate">
                    {job.location_city}
                    {job.location_state ? `, ${job.location_state}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm text-gray-700">
                <div className="p-2 bg-white rounded-md shadow-sm shrink-0">
                  <Briefcase className="w-4 h-4 text-gray-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase">
                    Experience
                  </p>
                  <p className="font-medium">
                    {job.min_experience !== undefined
                      ? `${job.min_experience} - ${job.max_experience} Years`
                      : "Not specified"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm text-gray-700">
                <div className="p-2 bg-white rounded-md shadow-sm shrink-0">
                  <Banknote className="w-4 h-4 text-gray-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase">
                    Compensation
                  </p>
                  <p className="font-medium">
                    {job.min_ctc !== undefined
                      ? `${job.currency} ${job.min_ctc} - ${job.max_ctc}`
                      : "Competitive"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm text-gray-700">
                <div className="p-2 bg-white rounded-md shadow-sm shrink-0">
                  <Globe className="w-4 h-4 text-gray-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase">
                    Work Mode
                  </p>
                  <p className="font-medium">
                    {job.is_remote_allowed ? "Remote Allowed" : "On-site"}
                  </p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                About the Role
              </h3>
              <div className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">
                {job.description ||
                  job.short_description ||
                  "No description provided."}
              </div>
            </div>

            {/* Skills */}
            {parsedSkills.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {parsedSkills.map((skill, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="px-3 py-1 text-sm font-normal"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Responsibilities */}
            {job.responsibilities && (
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900">
                  Key Responsibilities
                </h3>
                <div className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap pl-1">
                  {job.responsibilities}
                </div>
              </div>
            )}

            {/* Qualifications */}
            {job.qualifications && (
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900">Qualifications</h3>
                <div className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">
                  {job.qualifications}
                </div>
              </div>
            )}

            {/* Perks */}
            {job.perks && (
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900">
                  Perks & Benefits
                </h3>
                <div className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">
                  {job.perks}
                </div>
              </div>
            )}

            {/* Extra padding at bottom for safe scrolling */}
            <div className="h-4"></div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

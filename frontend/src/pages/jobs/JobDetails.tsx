// frontend/src/pages/jobs/JobDetails.tsx
import React, { useState } from "react";
import {
  X,
  MapPin,
  Briefcase,
  Clock,
  Calendar,
  Phone,
  Mail,
  Link as LinkIcon,
  Edit2,
  Copy,
  Check,
  ExternalLink,
  HandCoins,
} from "lucide-react";
import { Job, isJobActive } from "./types";
import { toast } from "sonner";
interface JobDetailsProps {
  job: Job;
  onClose: () => void;
  onEdit: (job: Job) => void;
  currency?: string;
}
import DOMPurify from "dompurify";
import { useCopyJobLink } from "./hook/CopyJobLink";

//       {/* internal application link tobe removed */}
export function JobDetails({ job, onClose, onEdit }: JobDetailsProps) {
  const { copyLink, copiedId } = useCopyJobLink();

  // Helper to safely render HTML content
  const SafeHTML = ({ content }: { content: string }) => (
    <div
      className="text-gray-700 whitespace-pre-wrap prose prose-sm max-w-none"
      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }}
    />
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-lg font-semibold">{job.title}</h1>
            {job.job_code && (
              <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded">
                {job.job_code}
              </span>
            )}
            {job.is_published ? (
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded">
                Published
              </span>
            ) : (
              <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded">
                Draft
              </span>
            )}
            {isJobActive(job) ? (
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded">
                Active
              </span>
            ) : (
              <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded">
                Inactive
              </span>
            )}
          </div>
          {job.short_description && (
            <p className="text-gray-600">{job.short_description}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit(job)}
            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            title="Edit Job"
          >
            <Edit2 className="w-5 h-5" />
          </button>
          <button
            onClick={onClose}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            title="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Quick Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {job.location_city && (
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-gray-600 mb-1">
              <MapPin className="w-4 h-4" />
              <span className="text-sm">Location</span>
            </div>
            <p>
              {job.location_city}
              {job.location_state && `, ${job.location_state}`}
              {!!job.is_remote_allowed && (
                <span className="block text-sm text-indigo-600 mt-1">
                  Remote OK
                </span>
              )}
            </p>
          </div>
        )}

        {job.employment_type && (
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-gray-600 mb-1">
              <Briefcase className="w-4 h-4" />
              <span className="text-sm">Employment Type</span>
            </div>
            <p>{job.employment_type}</p>
            {job.seniority_level && (
              <p className="text-sm text-gray-600 mt-1">
                {job.seniority_level}
              </p>
            )}
          </div>
        )}

        {(job.min_experience !== undefined ||
          job.max_experience !== undefined) && (
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-gray-600 mb-1">
              <Clock className="w-4 h-4" />
              <span className="text-sm">Experience</span>
            </div>
            <p>
              {job.min_experience !== undefined &&
              job.max_experience !== undefined
                ? `${job.min_experience} - ${job.max_experience} years`
                : job.min_experience !== undefined
                  ? `${job.min_experience}+ years`
                  : `Up to ${job.max_experience} years`}
            </p>
          </div>
        )}

        {(job.min_ctc !== undefined || job.max_ctc !== undefined) && (
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-gray-600 mb-1">
              <HandCoins className="w-4 h-4" />
              <span className="text-sm">Compensation</span>
            </div>
            <p>
              {job.min_ctc !== undefined && job.max_ctc !== undefined
                ? `${job.currency || "INR"} ${job.min_ctc} - ${job.max_ctc}`
                : job.min_ctc !== undefined
                  ? `${job.currency || "INR"} ${job.min_ctc}+`
                  : `Up to ${job.currency || "INR"} ${job.max_ctc}`}
            </p>
          </div>
        )}
      </div>

      {/* Description ( Description -> candidate’s Profile) */}
      {job.description && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-3">Candidate's Profile</h2>
          <SafeHTML content={job.description} />
        </div>
      )}

      {/* Skills */}
      {job.skills && job.skills.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-3">Required Skills</h2>
          <div className="flex flex-wrap gap-2">
            {job.skills.map((skill, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Responsibilities (Responsibilities -> Job Profile )*/}
      {job.responsibilities && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-3">Job Profile</h2>
          <SafeHTML content={job.responsibilities} />
        </div>
      )}

      {/* Qualifications */}
      {job.qualifications && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-3">Qualifications</h2>
          <SafeHTML content={job.qualifications} />
        </div>
      )}

      {/* Perks */}
      {job.perks && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-3">Perks & Benefits</h2>
          <SafeHTML content={job.perks} />
        </div>
      )}

      {/* Tags */}
      {job.tags && job.tags.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-3">Tags</h2>
          <div className="flex flex-wrap gap-2">
            {job.tags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-gray-100 text-gray-700 rounded"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Contact & Apply */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-3">How to Apply</h2>
        <div className="space-y-3">
          {isJobActive(job) && Boolean(job.is_published) && (
            <div className="flex items-center gap-2 text-gray-700">
              <LinkIcon className="w-5 h-5 text-gray-400" />
              <a
                href={`/submit-job?jobid=${job.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                Apply
              </a>
            </div>
          )}

          {job.contact_email && (
            <div className="flex items-center gap-2 text-gray-700">
              <Mail className="w-5 h-5 text-gray-400" />
              <a
                href={`mailto:${job.contact_email}`}
                className="text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                {job.contact_email}
              </a>
            </div>
          )}
          {job.contact_phone && (
            <div className="flex items-center gap-2 text-gray-700">
              <Phone className="w-5 h-5 text-gray-400" />
              <a
                href={`tel:${job.contact_phone}`}
                className="text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                {job.contact_phone}
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Share this Job */}
      {isJobActive(job) && Boolean(job.is_published) && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-3">Share this Job</h2>

          <p className="text-sm text-indigo-700 mb-2">
            Send this link to candidates to have them apply directly for this
            role:
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex items-center bg-white border border-indigo-200 rounded-md px-3 h-9 flex-1 min-w-0">
              <code className="text-sm text-gray-600 truncate w-full">
                {`${window.location.origin}/submit-job?jobid=${job.id}`}
              </code>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => copyLink(job.id!)}
                className="flex items-center justify-center gap-2 px-3 h-9 bg-white border border-indigo-200 text-indigo-700 rounded-md hover:bg-indigo-50 transition-colors text-sm font-medium whitespace-nowrap"
                title="Copy Job Link"
              >
                {copiedId === job.id ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copiedId === job.id ? "Copied" : "Copy Link"}
              </button>
              <a
                href={`/submit-job?jobid=${job.id}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 px-3 h-9 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium whitespace-nowrap"
              >
                <ExternalLink className="w-4 h-4" />
                Open
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Publishing Info */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-3">Publishing Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          {job.publish_date && (
            <div>
              <span className="text-gray-600">Published on:</span>
              <div className="flex items-center gap-2 mt-1">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>
                  {new Date(job.publish_date).toLocaleDateString("en-GB")}
                </span>
              </div>
            </div>
          )}
          {job.expiry_date && (
            <div>
              <span className="text-gray-600">Expires on:</span>
              <div className="flex items-center gap-2 mt-1">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>
                  {new Date(job.expiry_date).toLocaleDateString("en-GB")}
                </span>
              </div>
            </div>
          )}
          {job.created_by && (
            <div>
              <span className="text-gray-600">Created by:</span>
              <p className="mt-1">{job.created_by}</p>
            </div>
          )}
          {job.updated_at && (
            <div>
              <span className="text-gray-600">Last updated:</span>
              <div className="flex items-center gap-2 mt-1">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>
                  {new Date(job.updated_at).toLocaleDateString("en-GB")}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

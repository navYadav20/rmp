import { useEffect, useState } from "react";
import api from "../../../api";
import { JobDetails } from "../types";

export function useJobCheck() {
  const [isLoadingJob, setIsLoadingJob] = useState(false);
  const [jobError, setJobError] = useState<string | null>(null);
  const [jobDetails, setJobDetails] = useState<JobDetails | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);

  useEffect(() => {
    const checkJobStatus = async () => {
      setIsLoadingJob(true);
      const searchParams = new URLSearchParams(window.location.search);
      const id = searchParams.get("jobid");

      if (!id) {
        setIsLoadingJob(false);
        return;
      }

      setJobId(id);

      try {
        const response = await api.get(`/jobs/${id}/check`);
        setJobDetails(response.data.job);
        setIsLoadingJob(false);
      } catch (error: any) {
        const msg =
          error.response?.data?.message || "Unable to verify job details.";
        setJobError(msg);
        setIsLoadingJob(false);
      }
    };

    checkJobStatus();
  }, []);

  return { isLoadingJob, jobError, jobDetails, jobId };
}

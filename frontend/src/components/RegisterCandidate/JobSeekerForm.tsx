import React, { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardDescription,
  CardTitle,
} from "../ui/card";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import api from "../../api";
import { SkillsSelector } from "../SkillsSelector";
import { JobSeekerFormData } from "./types";
import { useJobCheck } from "./hooks/useJobCheck";
import { useResumeParser } from "./hooks/useResumeParser";

import { CVUploadSection } from "./sections/CVUploadSection";
import { PersonalInfoSection } from "./sections/PersonalInfoSection";
import { ProfessionalInfoSection } from "./sections/ProfessionalInfoSection";
import { ContractRoleSection } from "./sections/ContractRoleSection";
import { SubmitButton } from "./sections/SubmitButton";

const YEARS = Array.from({ length: 31 }, (_, i) => i.toString());
const MONTHS = Array.from({ length: 12 }, (_, i) => i.toString());

export function JobSeekerForm() {
  // job check hook
  const { isLoadingJob, jobError, jobDetails, jobId } = useJobCheck();

  // react-hook-form
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
    control,
  } = useForm<JobSeekerFormData>({
    defaultValues: {
      name: "",
      mobile: "",
      email: "",
      keySkills: [],
      location: "",
      totalExperience: "0.0",
      noticePeriod: "",
      currentCTC: "",
      expectedCTC: "",
      contractRole: "",
    },
  });

  // resume parser hook (requires setValue to autofill)
  const { selectedFile, isParsing, handleFileChange, resetFile } =
    useResumeParser(setValue);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expYear, setExpYear] = useState("0");
  const [expMonth, setExpMonth] = useState("0");

  // to trigger native input click from CVUploadSection
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const combinedExperience = `${expYear}.${expMonth}`;
    setValue("totalExperience", combinedExperience);
  }, [expYear, expMonth, setValue]);

  const onSubmit = async (data: JobSeekerFormData) => {
    if (!selectedFile) {
      toast.error("Please upload a CV/Resume before submitting.");
      return;
    }
    if (data.keySkills.length === 0) {
      toast.error("Please select at least one key skill.");
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData();

    if (jobId) {
      formData.append("jobId", jobId);
    }

    formData.append("resume", selectedFile);

    formData.append("name", data.name);
    formData.append("email", data.email);
    formData.append("location", data.location);
    formData.append("contact_no", data.mobile);
    formData.append("skills", data.keySkills.join(", "));
    formData.append("experience_years", data.totalExperience);
    formData.append("notice_period_days", data.noticePeriod);
    formData.append("current_ctc", data.currentCTC);
    formData.append("expected_ctc", data.expectedCTC);
    formData.append("ready_for_contract", data.contractRole);

    try {
      const response = await api.post("/applications/submit", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success(
        response.data.message || "Application submitted successfully!"
      );

      reset();
      resetFile();
      setExpYear("0");
      setExpMonth("0");
    } catch (error: any) {
      if (error.response?.status === 409) {
        toast.warning(error.response.data.message);
      } else {
        console.error("Submission error:", error);
        toast.error(
          error.response?.data?.message || "Failed to submit application"
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // helper to trigger hidden input from CVUploadSection
  const handleChooseFileClick = () => {
    const el = document.getElementById("cv") as HTMLInputElement | null;
    if (el) el.click();
  };

  // --- RENDER: LOADING STATE ---
  if (isLoadingJob) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-muted-foreground">Verifying job details...</p>
      </div>
    );
  }

  // --- RENDER: ERROR STATE (Job Not Found / Closed) ---
  if (jobError) {
    return (
      <Card className="max-w-xl mx-auto mt-8 border-destructive/50 bg-destructive/5">
        <CardHeader>
          <div className="flex items-center gap-3 text-destructive">
            <AlertCircle className="w-8 h-8" />
            <CardTitle>Application Unavailable</CardTitle>
          </div>
          <CardDescription className="text-base pt-2">
            {jobError}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <button
            className="btn btn-outline"
            onClick={() => (window.location.href = "/")}
          >
            Back to Home
          </button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-xl relative overflow-hidden">
      {/* Add a colored banner if applying for a specific job */}
      {jobDetails && (
        <div className="bg-primary/10 border-b border-primary/20 p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-primary" />
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Applying For
            </p>
            <h2 className="text-lg font-bold text-primary leading-tight">
              {jobDetails.title}
            </h2>
          </div>
          {jobDetails.job_code && (
            <div className="ml-auto text-xs bg-background px-2 py-1 rounded border">
              {jobDetails.job_code}
            </div>
          )}
        </div>
      )}

      <CardHeader>
        {!jobDetails && <CardTitle>General Application</CardTitle>}
        <CardDescription>
          {jobDetails
            ? "Please complete the form below to apply for this position."
            : "Join our talent pool by submitting your details below."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <CVUploadSection
            selectedFile={selectedFile}
            isParsing={isParsing}
            onChooseFileClick={handleChooseFileClick}
            onFileInputChange={handleFileChange}
          />

          <PersonalInfoSection
            register={register}
            control={control}
            errors={errors}
          />

          <ProfessionalInfoSection
            register={register}
            control={control}
            errors={errors}
            expYear={expYear}
            expMonth={expMonth}
            setExpYear={setExpYear}
            setExpMonth={setExpMonth}
          />

          <ContractRoleSection control={control} errors={errors} />

          <SubmitButton isSubmitting={isSubmitting} />
        </form>
      </CardContent>
    </Card>
  );
}

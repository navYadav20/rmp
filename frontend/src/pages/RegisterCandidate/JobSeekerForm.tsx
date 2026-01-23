import React, { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardDescription,
  CardTitle,
} from "../../components/ui/card";
import { Loader2, AlertCircle, CheckCircle2, Eye } from "lucide-react";
import api from "../../api";
import { JobSeekerFormData } from "./types";
import { useJobCheck } from "./hooks/useJobCheck";
import { useResumeParser } from "./hooks/useResumeParser";

import { CVUploadSection } from "./sections/CVUploadSection";
import { PersonalInfoSection } from "./sections/PersonalInfoSection";
import { ProfessionalInfoSection } from "./sections/ProfessionalInfoSection";
import { ContractRoleSection } from "./sections/ContractRoleSection";
import { SubmitButton } from "./sections/SubmitButton";
import { Button } from "../../components/ui/button";
import { JobDetailsModal } from "./sections/JobDetailsModal";

export function JobSeekerForm() {
  const { isLoadingJob, jobError, jobDetails, jobId } = useJobCheck();
  // 1. DETERMINE CURRENCY
  // If job exists, use its currency. Otherwise, default to INR.
  const applicationCurrency = jobDetails?.currency || "INR";
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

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
      dob: "",
      keySkills: [],
      location: "",
      totalExperience: "0.0",
      noticePeriod: "",
      currentCTC: "",
      expectedCTC: "",
      contractRole: "",
    },
  });

  const { selectedFile, isParsing, handleFileChange, resetFile } =
    useResumeParser(setValue);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [expYear, setExpYear] = useState("0");
  const [expMonth, setExpMonth] = useState("0");

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const years = parseInt(expYear) || 0;
    const months = parseInt(expMonth) || 0;
    // Calculate proper decimal: Years + (Months / 12)
    // e.g. 0 Years, 6 Months -> 0 + 0.5 = 0.5
    // e.g. 2 Years, 4 Months -> 2 + 0.33 = 2.33
    const decimalExp = years + months / 12;

    setValue("totalExperience", decimalExp.toString());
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
      formData.append("job_id", jobId);
    }
    formData.append("email", data.email);

    formData.append("resume", selectedFile);

    formData.append("name", data.name);
    formData.append("email", data.email);
    formData.append("dob", data.dob);
    formData.append("location", data.location);
    formData.append("contact_no", data.mobile);
    formData.append("skills", data.keySkills.join(", "));
    formData.append("experience_years", data.totalExperience);
    formData.append("notice_period_days", data.noticePeriod);
    formData.append("current_ctc", data.currentCTC);
    formData.append("expected_ctc", data.expectedCTC);
    formData.append("currency", applicationCurrency);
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
      setIsSubmitted(true);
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

  if (isLoadingJob) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-muted-foreground">Verifying job details...</p>
      </div>
    );
  }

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
        {/* <CardContent>
          <button
            className="btn btn-outline"
            onClick={() => (window.location.href = "/")}
          >
            Back to Home
          </button>
        </CardContent> */}
      </Card>
    );
  }

  // success message
  if (isSubmitted) {
    return (
      <Card className="shadow-xl max-w-2xl mx-auto mt-8 text-center py-12">
        <CardContent className="flex flex-col items-center gap-6">
          <div className="rounded-full bg-green-100 p-4">
            <CheckCircle2 className="w-16 h-16 text-green-600" />
          </div>
          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-gray-900">
              Application Submitted Successfully!
            </h2>
            <p className="text-gray-600 max-w-md mx-auto leading-relaxed">
              Thank you for applying. Your application has been received
              successfully. Our team will review your profile and contact you if
              your skills match our requirements.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-xl relative overflow-hidden">
      {jobDetails && (
        <div className="flex items-center justify-center gap-3 bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-center md:text-left">
          <div className="leading-tight">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Job Details
            </p>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-semibold text-primary">
              {jobDetails.title} ({jobDetails.job_code})
            </h1>
            <Button
              variant="outline"
              size="sm"
              className="bg-white hover:bg-gray-50 text-xs border-primary/20 shadow-sm cursor-pointer mt-2"
              onClick={() => setIsDetailsOpen(true)}
            >
              <Eye className="w-2 h-2" />
              View Job Description
            </Button>
          </div>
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
            currency={applicationCurrency}
          />

          <ContractRoleSection control={control} errors={errors} />

          <SubmitButton isSubmitting={isSubmitting} />
        </form>
      </CardContent>
      <JobDetailsModal
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        job={jobDetails}
      />
    </Card>
  );
}

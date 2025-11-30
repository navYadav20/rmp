import { useState } from "react";
import api from "../../../api";
import { toast } from "sonner";
import type { UseFormSetValue } from "react-hook-form";
import type { JobSeekerFormData } from "../types";

/**
 * useResumeParser
 * - Accepts setValue function from react-hook-form so it can auto-fill fields.
 * - Returns selectedFile, isParsing and handler to attach to the file input onChange.
 */
export function useResumeParser(setValue: UseFormSetValue<JobSeekerFormData>) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size should not exceed 5MB");
        return;
      }
      if (!file.name.match(/\.(pdf|doc|docx)$/i)) {
        toast.error("Only PDF, DOC, and DOCX files are allowed");
        return;
      }
      setSelectedFile(file);
      setIsParsing(true);
      toast.info("Parsing resume for details...");

      const parseFormData = new FormData();
      parseFormData.append("resume", file);

      try {
        const response = await api.post(
          "/applications/parse-resume",
          parseFormData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );

        const { name, email, contact } = response.data;

        if (name && name !== "Could not determine name") {
          setValue("name", name);
        }
        if (email) {
          setValue("email", email);
        }
        if (contact) {
          setValue("mobile", contact);
        }

        toast.success("CV uploaded and parsed successfully!");
      } catch (error: any) {
        console.error("Parsing error:", error);
        toast.error(error.response?.data?.message || "Failed to parse resume.");
      } finally {
        setIsParsing(false);
      }
    }
  };

  const resetFile = () => {
    setSelectedFile(null);
    setIsParsing(false);
  };

  return { selectedFile, isParsing, handleFileChange, resetFile };
}

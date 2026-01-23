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
      const toastId = toast.loading("Parsing resume..."); // Show loading state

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

        const { name, email, contact, location } = response.data;
        let fieldsFound = 0;

        if (name && name !== "Could not determine name") {
          setValue("name", name);
          fieldsFound++;
        }
        if (email) {
          setValue("email", email);
          fieldsFound++;
        }
        if (contact) {
          setValue("mobile", contact);
          fieldsFound++;
        }
        if (location) {
          setValue("location", location);
          fieldsFound++;
        }
        if (response.data.skills && response.data.skills.length > 0) {
          setValue("keySkills", response.data.skills);
          fieldsFound++;
        }

        toast.dismiss(toastId);

        if (fieldsFound > 0) {
          toast.success("CV uploaded and parsed successfully", {
            description: "Kindly review the auto-filled details.",
          });
        } else {
          // No data found case
          toast.warning("CV uploaded, but details could not be parsed", {
            description: "Please enter your Name, Email, & Mobile manually.",
            duration: 5000,
          });
        }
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

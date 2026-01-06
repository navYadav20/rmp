import React from "react";
import { Button } from "../../../components/ui/button";
import { Label } from "../../../components/ui/label";
import { Upload, Loader2 } from "lucide-react";

interface Props {
  selectedFile: File | null;
  isParsing: boolean;
  onChooseFileClick: () => void;
  onFileInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const CVUploadSection: React.FC<Props> = ({
  selectedFile,
  isParsing,
  onChooseFileClick,
  onFileInputChange,
}) => {
  return (
    <div className="space-y-4">
      <h3 className="text-slate-900 flex items-center gap-2">
        <Upload className="w-5 h-5" />
        CV/Resume Upload
      </h3>
      <div className="space-y-2">
        <Label htmlFor="cv">
          Upload CV/Resume <span className="text-red-500">*</span>
        </Label>
        <p className="text-sm text-slate-500">
          Uploading your CV/Resume will automatically extract and pre-fill your
          personal details to save time. Please review and edit the information
          before submitting.
        </p>
        <div className="flex items-center gap-4">
          <Button
            type="button"
            variant="outline"
            className="relative"
            onClick={onChooseFileClick}
            disabled={isParsing}
          >
            {isParsing ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Upload className="w-4 h-4 mr-2" />
            )}
            {isParsing ? "Parsing..." : "Choose File"}
          </Button>
          <span className="text-slate-600">
            {selectedFile ? selectedFile.name : "No file selected"}
          </span>
          <input
            id="cv"
            type="file"
            accept=".pdf,.doc,.docx"
            className="hidden"
            onChange={onFileInputChange}
            disabled={isParsing}
          />
        </div>
        <p className="text-sm text-slate-500">
          Accepted formats: PDF, DOC, DOCX (Max 5MB)
        </p>
      </div>
    </div>
  );
};

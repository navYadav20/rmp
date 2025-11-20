import { useState, useEffect } from "react";
import { useForm } from "react-hook-form@7.55.0";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { toast } from "sonner@2.0.3";
import { User, Mail, Phone, MapPin, Briefcase, DollarSign, Save, Upload, FileText } from "lucide-react";

interface Candidate {
  id: string;
  name: string;
  email: string;
  mobile: string;
  keySkills: string[];
  location: string;
  totalExperience: string;
  noticePeriod: string;
  currentCTC: string;
  expectedCTC: string;
  contractRole: string;
  cvUploadDate: Date;
}

interface EditCandidateFormData {
  name: string;
  mobile: string;
  email: string;
  keySkills: string;
  location: string;
  totalExperience: string;
  noticePeriod: string;
  currentCTC: string;
  expectedCTC: string;
  contractRole: string;
}

interface EditCandidateFormProps {
  candidate: Candidate;
  onSave: (updatedCandidate: Candidate) => void;
  onCancel: () => void;
}

export function EditCandidateForm({ candidate, onSave, onCancel }: EditCandidateFormProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<EditCandidateFormData>({
    defaultValues: {
      name: candidate.name,
      mobile: candidate.mobile,
      email: candidate.email,
      keySkills: candidate.keySkills.join(", "),
      location: candidate.location,
      totalExperience: candidate.totalExperience,
      noticePeriod: candidate.noticePeriod,
      currentCTC: candidate.currentCTC,
      expectedCTC: candidate.expectedCTC,
      contractRole: candidate.contractRole,
    },
  });

  const contractRole = watch("contractRole");
  const totalExperience = watch("totalExperience");
  const noticePeriod = watch("noticePeriod");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      toast.success("New CV uploaded successfully");
    }
  };

  const onSubmit = (data: EditCandidateFormData) => {
    const updatedCandidate: Candidate = {
      ...candidate,
      name: data.name,
      mobile: data.mobile,
      email: data.email,
      keySkills: data.keySkills.split(",").map((skill) => skill.trim()),
      location: data.location,
      totalExperience: data.totalExperience,
      noticePeriod: data.noticePeriod,
      currentCTC: data.currentCTC,
      expectedCTC: data.expectedCTC,
      contractRole: data.contractRole,
      // Update CV upload date only if a new file was uploaded
      cvUploadDate: selectedFile ? new Date() : candidate.cvUploadDate,
    };

    onSave(updatedCandidate);
    toast.success(
      selectedFile 
        ? "Candidate details and CV updated successfully!" 
        : "Candidate details updated successfully!"
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Personal Information Section */}
      <div className="space-y-4">
        <h3 className="text-slate-900 flex items-center gap-2">
          <User className="w-5 h-5" />
          Personal Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name">Full Name *</Label>
            <Input
              id="edit-name"
              placeholder="Enter full name"
              {...register("name", { required: "Name is required" })}
              className={errors.name ? "border-red-500" : ""}
            />
            {errors.name && (
              <p className="text-red-500 text-sm">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-mobile">Mobile Number *</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                id="edit-mobile"
                placeholder="+1 (555) 000-0000"
                className={`pl-10 ${errors.mobile ? "border-red-500" : ""}`}
                {...register("mobile", {
                  required: "Mobile number is required",
                  pattern: {
                    value: /^[0-9+\s()-]+$/,
                    message: "Invalid mobile number",
                  },
                })}
              />
            </div>
            {errors.mobile && (
              <p className="text-red-500 text-sm">{errors.mobile.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-email">Email Address *</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                id="edit-email"
                type="email"
                placeholder="your.email@example.com"
                className={`pl-10 ${errors.email ? "border-red-500" : ""}`}
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Invalid email address",
                  },
                })}
              />
            </div>
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-location">Location *</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                id="edit-location"
                placeholder="City, State"
                className={`pl-10 ${errors.location ? "border-red-500" : ""}`}
                {...register("location", { required: "Location is required" })}
              />
            </div>
            {errors.location && (
              <p className="text-red-500 text-sm">{errors.location.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-keySkills">Key Skills *</Label>
          <Textarea
            id="edit-keySkills"
            placeholder="e.g., React, Node.js, Python, Project Management..."
            rows={3}
            className={errors.keySkills ? "border-red-500" : ""}
            {...register("keySkills", { required: "Key skills are required" })}
          />
          <p className="text-sm text-slate-500">Separate skills with commas</p>
          {errors.keySkills && (
            <p className="text-red-500 text-sm">{errors.keySkills.message}</p>
          )}
        </div>
      </div>

      {/* Professional Information Section */}
      <div className="space-y-4 pt-4 border-t">
        <h3 className="text-slate-900 flex items-center gap-2">
          <Briefcase className="w-5 h-5" />
          Professional Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="edit-totalExperience">Total Experience *</Label>
            <Select
              value={totalExperience}
              onValueChange={(value) => setValue("totalExperience", value)}
            >
              <SelectTrigger className={errors.totalExperience ? "border-red-500" : ""}>
                <SelectValue placeholder="Select experience" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fresher">Fresher</SelectItem>
                <SelectItem value="0-1">0-1 years</SelectItem>
                <SelectItem value="1-3">1-3 years</SelectItem>
                <SelectItem value="3-5">3-5 years</SelectItem>
                <SelectItem value="5-7">5-7 years</SelectItem>
                <SelectItem value="7-10">7-10 years</SelectItem>
                <SelectItem value="10+">10+ years</SelectItem>
              </SelectContent>
            </Select>
            <input
              type="hidden"
              {...register("totalExperience", {
                required: "Total experience is required",
              })}
            />
            {errors.totalExperience && (
              <p className="text-red-500 text-sm">{errors.totalExperience.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-noticePeriod">Notice Period *</Label>
            <Select
              value={noticePeriod}
              onValueChange={(value) => setValue("noticePeriod", value)}
            >
              <SelectTrigger className={errors.noticePeriod ? "border-red-500" : ""}>
                <SelectValue placeholder="Select notice period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="immediate">Immediate</SelectItem>
                <SelectItem value="15-days">15 days</SelectItem>
                <SelectItem value="30-days">30 days</SelectItem>
                <SelectItem value="60-days">60 days</SelectItem>
                <SelectItem value="90-days">90 days</SelectItem>
              </SelectContent>
            </Select>
            <input
              type="hidden"
              {...register("noticePeriod", {
                required: "Notice period is required",
              })}
            />
            {errors.noticePeriod && (
              <p className="text-red-500 text-sm">{errors.noticePeriod.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-currentCTC">Current CTC *</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                id="edit-currentCTC"
                placeholder="e.g., 50000 or 5 LPA"
                className={`pl-10 ${errors.currentCTC ? "border-red-500" : ""}`}
                {...register("currentCTC", { required: "Current CTC is required" })}
              />
            </div>
            {errors.currentCTC && (
              <p className="text-red-500 text-sm">{errors.currentCTC.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-expectedCTC">Expected CTC *</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                id="edit-expectedCTC"
                placeholder="e.g., 70000 or 7 LPA"
                className={`pl-10 ${errors.expectedCTC ? "border-red-500" : ""}`}
                {...register("expectedCTC", { required: "Expected CTC is required" })}
              />
            </div>
            {errors.expectedCTC && (
              <p className="text-red-500 text-sm">{errors.expectedCTC.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Contract Role & CV Upload */}
      <div className="space-y-4 pt-4 border-t">
        <h3 className="text-slate-900 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Additional Information
        </h3>
        
        <div className="space-y-2">
          <Label>Are you ready for a Contract role? *</Label>
          <RadioGroup
            value={contractRole}
            onValueChange={(value) => setValue("contractRole", value)}
            className="flex gap-4"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="yes" id="edit-contract-yes" />
              <Label htmlFor="edit-contract-yes" className="cursor-pointer">Yes</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="no" id="edit-contract-no" />
              <Label htmlFor="edit-contract-no" className="cursor-pointer">No</Label>
            </div>
          </RadioGroup>
          <input
            type="hidden"
            {...register("contractRole", {
              required: "Please select an option",
            })}
          />
          {errors.contractRole && (
            <p className="text-red-500 text-sm">{errors.contractRole.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-cv">Upload New CV/Resume</Label>
          <div className="flex items-center gap-4">
            <Button
              type="button"
              variant="outline"
              className="relative"
              onClick={() => document.getElementById("edit-cv")?.click()}
            >
              <Upload className="w-4 h-4 mr-2" />
              Choose File
            </Button>
            <span className="text-slate-600">
              {selectedFile ? selectedFile.name : "No new file selected"}
            </span>
            <input
              id="edit-cv"
              type="file"
              accept=".pdf,.doc,.docx"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
          <p className="text-sm text-slate-500">
            Accepted formats: PDF, DOC, DOCX (Max 5MB). Leave empty to keep existing CV.
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-6 border-t">
        <Button type="submit" className="flex-1">
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

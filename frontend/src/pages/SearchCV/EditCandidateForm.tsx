import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { RadioGroup, RadioGroupItem } from "../../components/ui/radio-group";
import { toast } from "sonner";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  DollarSign,
  Save,
  Upload,
  FileText,
  Clock,
  Loader2,
} from "lucide-react";
import { SkillsSelector } from "../../components/SkillsSelector";
import api from "../../api";

const YEARS = Array.from({ length: 31 }, (_, i) => i.toString());
const MONTHS = Array.from({ length: 12 }, (_, i) => i.toString());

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
  resume_filename?: string;
}

interface EditCandidateFormData {
  name: string;
  mobile: string;
  email: string;
  keySkills: string[];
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

export function EditCandidateForm({
  candidate,
  onSave,
  onCancel,
}: EditCandidateFormProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  //  calculate projected experience for the edit form
  const baseExpVal = Number(candidate.totalExperience || 0);

  let extraMonths = 0;
  if (candidate.cvUploadDate) {
    const uploadDate = new Date(candidate.cvUploadDate);
    const now = new Date();

    if (!isNaN(uploadDate.getTime())) {
      extraMonths = (now.getFullYear() - uploadDate.getFullYear()) * 12;
      extraMonths += now.getMonth() - uploadDate.getMonth();

      if (now.getDate() < uploadDate.getDate()) {
        extraMonths--;
      }
    }
  }

  const totalMonths =
    Math.round(baseExpVal * 12) + (extraMonths > 0 ? extraMonths : 0);
  const initYears = Math.floor(totalMonths / 12);
  const initMonths = totalMonths % 12;

  const [expYear, setExpYear] = useState<string>(String(initYears));
  const [expMonth, setExpMonth] = useState<string>(String(initMonths));

  const initialSkills = Array.isArray(candidate.keySkills)
    ? candidate.keySkills
    : ((candidate.keySkills as string) || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    control,
  } = useForm<EditCandidateFormData>({
    defaultValues: {
      name: candidate.name,
      mobile: candidate.mobile,
      email: candidate.email,
      keySkills: initialSkills,
      location: candidate.location,
      totalExperience: candidate.totalExperience,
      noticePeriod: String(candidate.noticePeriod), // Ensure it's string "0", "30"
      currentCTC: candidate.currentCTC,
      expectedCTC: candidate.expectedCTC,
      contractRole:
        candidate.contractRole === "yes" || candidate.contractRole === "true"
          ? "yes"
          : "no",
    },
  });

  // Keep totalExperience updated when dropdowns change
  useEffect(() => {
    const years = parseInt(expYear) || 0;
    const months = parseInt(expMonth) || 0;
    const decimalExp = years + months / 12;

    setValue("totalExperience", decimalExp.toString());
  }, [expYear, expMonth, setValue]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size should not exceed 5MB");
        return;
      }
      setSelectedFile(file);
      toast.success("New CV selected");
    }
  };

  const onSubmit = async (data: EditCandidateFormData) => {
    setIsSubmitting(true);

    const formData = new FormData();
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

    // Only append resume if a new one was selected
    if (selectedFile) {
      formData.append("resume", selectedFile);
    }

    try {
      // Call the new PUT endpoint
      const response = await api.put(
        `/applications/${candidate.id}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      // Map the backend response back to frontend Candidate interface
      const apiData = response.data.candidate;
      const updatedCandidate: Candidate = {
        id: apiData.id,
        name: apiData.name,
        email: apiData.email,
        mobile: apiData.contact_no,
        keySkills: apiData.skills
          ? apiData.skills.split(",").map((s: string) => s.trim())
          : [],
        location: apiData.location,
        totalExperience: apiData.experience_years,
        noticePeriod: apiData.notice_period_days,
        currentCTC: apiData.current_ctc,
        expectedCTC: apiData.expected_ctc,
        contractRole: apiData.ready_for_contract ? "yes" : "no",
        cvUploadDate: new Date(apiData.cv_upload_date),
        resume_filename: apiData.resume_filename,
      };

      onSave(updatedCandidate); // Update parent state
      toast.success("Candidate details updated successfully!");
    } catch (error: any) {
      console.error("Update error:", error);
      toast.error(
        error.response?.data?.message || "Failed to update candidate"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Personal Information */}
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
              {...register("name", { required: "Required" })}
              className={errors.name ? "border-red-500" : ""}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-mobile">Mobile Number *</Label>
            <Input
              id="edit-mobile"
              placeholder="+1 (555) 000-0000"
              {...register("mobile", { required: "Required" })}
              className={errors.mobile ? "border-red-500" : ""}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-email">Email Address *</Label>
            <Input
              id="edit-email"
              type="email"
              placeholder="email@example.com"
              {...register("email", { required: "Required" })}
              className={errors.email ? "border-red-500" : ""}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-location">Location *</Label>
            <Input
              id="edit-location"
              placeholder="City, State"
              {...register("location", { required: "Required" })}
              className={errors.location ? "border-red-500" : ""}
            />
          </div>
        </div>

        {/* Skills Selector */}
        <div className="space-y-2">
          <Label htmlFor="edit-keySkills">Key Skills *</Label>
          <Controller
            name="keySkills"
            control={control}
            rules={{ required: "At least one skill is required" }}
            render={({ field }) => (
              <SkillsSelector value={field.value} onChange={field.onChange} />
            )}
          />
          {errors.keySkills && (
            <p className="text-red-500 text-sm">
              At least one skill is required
            </p>
          )}
        </div>
      </div>

      {/* Professional Information */}
      <div className="space-y-4 pt-4 border-t">
        <h3 className="text-slate-900 flex items-center gap-2">
          <Briefcase className="w-5 h-5" />
          Professional Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Split Experience Dropdowns */}
          <div className="space-y-2">
            <Label>Total Experience *</Label>
            <div className="flex gap-2">
              <div className="flex-1">
                <Select value={expYear} onValueChange={setExpYear}>
                  <SelectTrigger>
                    <SelectValue placeholder="Years" />
                  </SelectTrigger>
                  <SelectContent>
                    {YEARS.map((y) => (
                      <SelectItem key={y} value={y}>
                        {y} Years
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1">
                <Select value={expMonth} onValueChange={setExpMonth}>
                  <SelectTrigger>
                    <SelectValue placeholder="Months" />
                  </SelectTrigger>
                  <SelectContent>
                    {MONTHS.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m} Months
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <input type="hidden" {...register("totalExperience")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-noticePeriod">Notice Period *</Label>
            <Controller
              name="noticePeriod"
              control={control}
              rules={{ required: "Required" }}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    className={errors.noticePeriod ? "border-red-500" : ""}
                  >
                    <SelectValue placeholder="Select notice period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Immediate</SelectItem>
                    <SelectItem value="15">15 days</SelectItem>
                    <SelectItem value="30">30 days</SelectItem>
                    <SelectItem value="60">60 days</SelectItem>
                    <SelectItem value="90">90 days</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-currentCTC">Current CTC *</Label>
            <div className="relative">
              {/* <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /> */}
              <Input
                id="edit-currentCTC"
                // className={`pl-10 ${errors.currentCTC ? "border-red-500" : ""}`}
                {...register("currentCTC", { required: "Required" })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-expectedCTC">Expected CTC *</Label>
            <div className="relative">
              {/* <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /> */}
              <Input
                id="edit-expectedCTC"
                // className={`pl-10 ${errors.currentCTC ? "border-red-500" : ""}`}
                {...register("expectedCTC", { required: "Required" })}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Contract & Resume */}
      <div className="space-y-4 pt-4 border-t">
        <h3 className="text-slate-900 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Additional Information
        </h3>

        <div className="space-y-2">
          <Label>Are you ready for a Contract role? *</Label>
          <Controller
            name="contractRole"
            control={control}
            rules={{ required: "Required" }}
            render={({ field }) => (
              <RadioGroup
                value={field.value}
                onValueChange={field.onChange}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id="edit-contract-yes" />
                  <Label htmlFor="edit-contract-yes">Yes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id="edit-contract-no" />
                  <Label htmlFor="edit-contract-no">No</Label>
                </div>
              </RadioGroup>
            )}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-cv">Upload New CV/Resume (Optional)</Label>
          <div className="flex items-center gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => document.getElementById("edit-cv")?.click()}
            >
              <Upload className="w-4 h-4 mr-2" />
              Choose File
            </Button>
            <span className="text-slate-600 text-sm">
              {selectedFile
                ? selectedFile.name
                : candidate.resume_filename
                ? `Current: ${candidate.resume_filename.substring(0, 20)}...`
                : "No file selected"}
            </span>
            <input
              id="edit-cv"
              type="file"
              accept=".pdf,.doc,.docx"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-6 border-t">
        <Button type="submit" className="flex-1" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          {isSubmitting ? "Saving..." : "Save Changes"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

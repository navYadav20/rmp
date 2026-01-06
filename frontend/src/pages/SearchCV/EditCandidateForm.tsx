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
  Briefcase,
  IndianRupee,
  Save,
  Upload,
  FileText,
  Clock,
  Loader2,
} from "lucide-react";
import { SkillsSelector } from "../../components/SkillsSelector";
import api from "../../api";
import { CTCInput } from "../../components/CTCInput";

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
  currency?: string;
  dob?: Date;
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
  currency: string;
  dob: string;
}

interface EditCandidateFormProps {
  candidate: Candidate;
  onSave: (updatedCandidate: Candidate) => void;
  onCancel: () => void;
}

// helper to format Date -> YYYY-MM-DD
const formatDateForInput = (date?: Date | string) => {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  return d.toISOString().split("T")[0];
};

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
    watch,
  } = useForm<EditCandidateFormData>({
    defaultValues: {
      name: candidate.name,
      mobile: candidate.mobile,
      email: candidate.email,
      dob: formatDateForInput(candidate.dob),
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
      currency: candidate.currency || "INR",
    },
  });

  const selectedCurrency = watch("currency");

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
    formData.append("dob", data.dob);
    formData.append("skills", data.keySkills.join(", "));
    formData.append("experience_years", data.totalExperience);
    formData.append("notice_period_days", data.noticePeriod);
    formData.append("current_ctc", data.currentCTC);
    formData.append("expected_ctc", data.expectedCTC);
    formData.append("ready_for_contract", data.contractRole);
    formData.append("currency", data.currency);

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
        dob: new Date(apiData.dob),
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
        currency: apiData.currency,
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

  const handleMobileInput = (e: React.FormEvent<HTMLInputElement>) => {
    e.currentTarget.value = e.currentTarget.value.replace(/[^0-9+\s()-]/g, "");

    if (e.currentTarget.value.length > 15) {
      e.currentTarget.value = e.currentTarget.value.slice(0, 15);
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
            <Label htmlFor="edit-name">
              Full Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="edit-name"
              placeholder="Enter full name"
              {...register("name", { required: "Required" })}
              className={errors.name ? "border-red-500" : ""}
            />
            {errors.name && (
              <p className="text-red-500 text-sm">Name is required</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-mobile">
              Mobile Number<span className="text-red-500">*</span>
            </Label>
            <Input
              id="edit-mobile"
              placeholder="+917762XXXXXX"
              onInput={handleMobileInput}
              className={`${errors.mobile ? "border-red-500" : ""}`}
              {...register("mobile", {
                required: "Mobile number is required",
                minLength: {
                  value: 10,
                  message: "Mobile number must be at least 10 digits",
                },
                pattern: {
                  value: /^[0-9+\s()-]+$/,
                  message: "Invalid mobile number format",
                },
              })}
            />
            {errors.mobile && (
              <p className="text-red-500 text-sm">{errors.mobile.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-email">
              Email Address<span className="text-red-500">*</span>
            </Label>
            <Input
              id="edit-email"
              type="email"
              placeholder="email@example.com"
              {...register("email", { required: "Required" })}
              className={errors.email ? "border-red-500" : ""}
            />
            {errors.email && (
              <p className="text-red-500 text-sm">Email is required</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-dob">
              Date of Birth<span className="text-red-500">*</span>
            </Label>
            <Input
              id="edit-dob"
              type="date"
              className={`cursor-pointer ${errors.dob ? "border-red-500" : ""}`}
              onKeyDown={(e) => e.preventDefault()}
              onClick={(e) => (e.target as HTMLInputElement).showPicker()}
              {...register("dob", {
                required: "Required",
                validate: (value) => {
                  const selected = new Date(value);
                  const now = new Date();
                  return (
                    selected < now || "Date of birth cannot be in the future"
                  );
                },
              })}
            />
            {errors.dob && (
              <p className="text-red-500 text-sm">Date of birth is required</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-location">
              Location<span className="text-red-500">*</span>
            </Label>
            <Input
              id="edit-location"
              placeholder="City, State"
              {...register("location", { required: "Required" })}
              className={errors.location ? "border-red-500" : ""}
            />
            {errors.location && (
              <p className="text-red-500 text-sm">Location is required</p>
            )}
          </div>
        </div>

        {/* Skills Selector */}
        <div className="space-y-2">
          <Label htmlFor="edit-keySkills">
            Key Skills<span className="text-red-500">*</span>
          </Label>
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
            <Label>
              Total Experience <span className="text-red-500">*</span>
            </Label>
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
            <Label htmlFor="edit-noticePeriod">
              Notice Period<span className="text-red-500">*</span>
            </Label>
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

          {/* currency selector */}
          <div className="space-y-2">
            <Label htmlFor="edit-currency">
              Currency<span className="text-red-500">*</span>
            </Label>
            <Controller
              name="currency"
              control={control}
              rules={{ required: "Required" }}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INR">INR (₹)</SelectItem>
                    <SelectItem value="USD">USD ($)</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="hidden md:block"></div>

          {/* Current CTC*/}
          <CTCInput
            control={control}
            name="currentCTC"
            label={`Current CTC (${selectedCurrency}) *`}
            error={errors.currentCTC?.message}
            currency={selectedCurrency}
            placeholderType="min"
          />

          {/* Expected CTC */}
          <CTCInput
            control={control}
            name="expectedCTC"
            label={`Expected CTC (${selectedCurrency}) *`}
            error={errors.expectedCTC?.message}
            currency={selectedCurrency}
            placeholderType="max"
          />
        </div>
      </div>

      {/* Contract & Resume */}
      <div className="space-y-4 pt-4 border-t">
        <h3 className="text-slate-900 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Additional Information
        </h3>

        <div className="space-y-2">
          <Label>
            Are you ready for a Contract role?
            <span className="text-red-500">*</span>
          </Label>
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

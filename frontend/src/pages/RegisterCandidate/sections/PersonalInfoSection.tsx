import React from "react";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { User, Phone, Mail, MapPin } from "lucide-react";
import { Controller, UseFormRegister, Control } from "react-hook-form";
import { SkillsSelector } from "../../../components/SkillsSelector";
import { JobSeekerFormData } from "../types";

interface Props {
  register: UseFormRegister<JobSeekerFormData>;
  control: Control<JobSeekerFormData, any>;
  errors: any;
}

export const PersonalInfoSection: React.FC<Props> = ({
  register,
  control,
  errors,
}) => {
  const handleMobileInput = (e: React.FormEvent<HTMLInputElement>) => {
    e.currentTarget.value = e.currentTarget.value.replace(/[^0-9+\s()-]/g, "");

    if (e.currentTarget.value.length > 15) {
      e.currentTarget.value = e.currentTarget.value.slice(0, 15);
    }
  };
  return (
    <div className="space-y-4 pt-4 border-t">
      <h3 className="text-slate-900 flex items-center gap-2">
        <User className="w-5 h-5" />
        Personal Information
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">
            Full Name <span className="text-red-500">*</span>
          </Label>
          <Input
            id="name"
            placeholder="Enter your full name"
            {...register("name", { required: "Name is required" })}
            className={errors.name ? "border-red-500" : ""}
          />
          {errors.name && (
            <p className="text-red-500 text-sm">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="mobile">
            Mobile Number <span className="text-red-500">*</span>
          </Label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              id="mobile"
              placeholder="+917762XXXXXX"
              onInput={handleMobileInput}
              className={`pl-10 ${errors.mobile ? "border-red-500" : ""}`}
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
          </div>
          {errors.mobile && (
            <p className="text-red-500 text-sm">{errors.mobile.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">
            Email Address <span className="text-red-500">*</span>
          </Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              id="email"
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

        {/* dob */}
        <div className="space-y-2">
          <Label htmlFor="dob">
            Date of Birth <span className="text-red-500">*</span>
          </Label>
          <div className="relative">
            <Input
              id="dob"
              type="date"
              className={`cursor-pointer ${errors.dob ? "border-red-500" : ""}`}
              onKeyDown={(e) => e.preventDefault()}
              onClick={(e) => (e.target as HTMLInputElement).showPicker()}
              {...register("dob", {
                required: "DOB is required",
                validate: (value) => {
                  const selected = new Date(value);
                  const now = new Date();
                  if (selected >= now) {
                    return "DOB must be in the past";
                  }
                  let age = now.getFullYear() - selected.getFullYear();
                  const monthDiff = now.getMonth() - selected.getMonth();
                  if (
                    monthDiff < 0 ||
                    (monthDiff === 0 && now.getDate() < selected.getDate())
                  ) {
                    age--;
                  }
                  if (age < 18) {
                    return "You must be at least 18 years old";
                  }
                  return true;
                },
              })}
            />
          </div>
          {errors.dob && (
            <p className="text-red-500 text-sm">{errors.dob.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">
            Location <span className="text-red-500">*</span>
          </Label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              id="location"
              placeholder="City, State"
              className={`pl-10 ${errors.location ? "border-red-500" : ""}`}
              {...register("location", {
                required: "Location is required",
              })}
            />
          </div>
          {errors.location && (
            <p className="text-red-500 text-sm">{errors.location.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="keySkills">
          Key Skills <span className="text-red-500">*</span>
        </Label>
        <Controller
          name="keySkills"
          control={control}
          rules={{
            required: "Skill is required",
            validate: (value) =>
              (value && value.length > 0) || "Skill is required",
          }}
          render={({ field }) => (
            <SkillsSelector value={field.value} onChange={field.onChange} />
          )}
        />
        {errors.keySkills && (
          <p className="text-red-500 text-sm">{errors.keySkills.message}</p>
        )}
      </div>
    </div>
  );
};

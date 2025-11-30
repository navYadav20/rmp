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
  return (
    <div className="space-y-4 pt-4 border-t">
      <h3 className="text-slate-900 flex items-center gap-2">
        <User className="w-5 h-5" />
        Personal Information
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name *</Label>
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
          <Label htmlFor="mobile">Mobile Number *</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              id="mobile"
              placeholder="+917762XXXXXX"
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
          <Label htmlFor="email">Email Address *</Label>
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

        <div className="space-y-2">
          <Label htmlFor="location">Location *</Label>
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
        <Label htmlFor="keySkills">Key Skills *</Label>
        <Controller
          name="keySkills"
          control={control}
          rules={{ required: "At least one skill is required" }}
          render={({ field }) => (
            <SkillsSelector value={field.value} onChange={field.onChange} />
          )}
        />
      </div>
    </div>
  );
};

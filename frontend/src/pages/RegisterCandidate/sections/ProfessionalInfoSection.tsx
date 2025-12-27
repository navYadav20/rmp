import React from "react";
import { Label } from "../../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Input } from "../../../components/ui/input";
import { Briefcase, DollarSign } from "lucide-react";
import { Controller, UseFormRegister, Control } from "react-hook-form";
import { JobSeekerFormData } from "../types";

const YEARS = Array.from({ length: 31 }, (_, i) => i.toString());
const MONTHS = Array.from({ length: 12 }, (_, i) => i.toString());

interface Props {
  register: UseFormRegister<JobSeekerFormData>;
  control: Control<JobSeekerFormData, any>;
  errors: any;
  expYear: string;
  expMonth: string;
  setExpYear: (v: string) => void;
  setExpMonth: (v: string) => void;
}

export const ProfessionalInfoSection: React.FC<Props> = ({
  register,
  control,
  errors,
  expYear,
  expMonth,
  setExpYear,
  setExpMonth,
}) => {
  // Helper to restrict input to 8 digits
  const handleCTCInput = (e: React.FormEvent<HTMLInputElement>) => {
    if (e.currentTarget.value.length > 8) {
      e.currentTarget.value = e.currentTarget.value.slice(0, 8);
    }
  };
  // restriction
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (["e", "E", "+", "-", "."].includes(e.key)) {
      e.preventDefault();
    }
  };

  return (
    <div className="space-y-4 pt-4 border-t">
      <h3 className="text-slate-900 flex items-center gap-2">
        <Briefcase className="w-5 h-5" />
        Professional Information
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="totalExperience">
            Total Experience *
            <p className="text-xs text-slate-400">
              (Fresher candidates can select 0 yrs & 0 months)
            </p>
          </Label>
          <div className="flex gap-2">
            <div className="flex-1">
              <Select value={expYear} onValueChange={setExpYear}>
                <SelectTrigger>
                  <SelectValue placeholder="Years" />
                </SelectTrigger>
                <SelectContent>
                  {YEARS.map((year) => (
                    <SelectItem key={year} value={year}>
                      {year} Years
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
                  {MONTHS.map((month) => (
                    <SelectItem key={month} value={month}>
                      {month} Months
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <input type="hidden" {...register("totalExperience")} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="noticePeriod">Notice Period *</Label>
          <Controller
            name="noticePeriod"
            control={control}
            rules={{ required: "Notice period is required" }}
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
          {errors.noticePeriod && (
            <p className="text-red-500 text-sm">
              {errors.noticePeriod.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="currentCTC">Current CTC *</Label>
          <div className="relative">
            {/* <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /> */}
            <Input
              id="currentCTC"
              type="number"
              min="0"
              placeholder="e.g., 400000"
              onInput={handleCTCInput}
              onKeyDown={handleKeyDown}
              className={` ${errors.currentCTC ? "border-red-500" : ""}`}
              {...register("currentCTC", {
                required: "Current CTC is required",
                min: { value: 0, message: "CTC cannot be negative" },
                maxLength: {
                  value: 8,
                  message: "CTC cannot exceed 8 digits",
                },
              })}
            />
            {errors.currentCTC && (
              <p className="text-red-500 text-sm">
                {errors.currentCTC.message}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="expectedCTC">Expected CTC *</Label>
          <div className="relative">
            {/* <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /> */}
            <Input
              id="expectedCTC"
              type="number"
              min="0"
              placeholder="e.g., 700000"
              onInput={handleCTCInput}
              onKeyDown={handleKeyDown}
              className={` ${errors.expectedCTC ? "border-red-500" : ""}`}
              {...register("expectedCTC", {
                required: "Expected CTC is required",
                min: { value: 0, message: "CTC cannot be negative" },
                maxLength: {
                  value: 8,
                  message: "CTC cannot exceed 8 digits",
                },
              })}
            />
            {errors.expectedCTC && (
              <p className="text-red-500 text-sm">
                {errors.expectedCTC.message}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

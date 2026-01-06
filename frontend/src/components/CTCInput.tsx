// frontend/src/components/CTCInput.tsx
import React from "react";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { IndianRupee, DollarSign } from "lucide-react";
import { formatWithCommas, numberToText } from "../utils/currencyFormatter";

interface CTCInputProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  error?: string;
  currency?: string;
  placeholderType?: "min" | "max";
}

export const CTCInput = <T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  error,
  currency = "INR",
  placeholderType,
}: CTCInputProps<T>) => {
  // Dynamic placeholder
  const getSmartPlaceholder = () => {
    if (placeholder) return placeholder;

    // USD
    if (currency === "USD") {
      if (placeholderType === "min") return "e.g. 40,000";
      if (placeholderType === "max") return "e.g. 90,000";
      return "e.g. 50,000";
    }

    // INR
    if (placeholderType === "min") return "e.g. 4,50,000";
    if (placeholderType === "max") return "e.g. 10,00,000";
    return "e.g. 5,00,000";
  };
  const dynamicPlaceholder = getSmartPlaceholder();

  return (
    <div className="space-y-2">
      <Label htmlFor={name}>
        {label} <span className="text-red-500">*</span>
      </Label>
      <Controller
        name={name}
        control={control}
        rules={{
          required: `${label} is required`,
          validate: (val) => parseInt(val) >= 0 || "CTC cannot be negative",
        }}
        render={({ field: { onChange, value, ...rest } }) => {
          // Pass currency to helpers
          const stringValue = value?.toString() || "";
          const displayValue = formatWithCommas(stringValue, currency);
          const textValue = numberToText(stringValue, currency);

          return (
            <div className="relative">
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {currency === "USD" ? (
                    <DollarSign className="w-4 h-4" />
                  ) : (
                    <IndianRupee className="w-4 h-4" />
                  )}
                </div>
                <Input
                  {...rest}
                  id={name}
                  type="text"
                  placeholder={dynamicPlaceholder}
                  className={`pl-10 ${error ? "border-red-500" : ""}`}
                  value={displayValue}
                  onChange={(e) => {
                    const rawValue = e.target.value.replace(/[^0-9]/g, "");

                    if (rawValue.length <= 8) {
                      onChange(rawValue);
                    }
                  }}
                />
              </div>

              {/* helper text (e.g. "Six Lakh Rupees") */}
              {value && !error && (
                <p className="text-xs text-green-600 mt-1 font-medium pl-1">
                  {textValue}
                </p>
              )}

              {/* Error Message */}
              {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
            </div>
          );
        }}
      />
    </div>
  );
};

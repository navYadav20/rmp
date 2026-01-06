import React from "react";
import { Label } from "../../../components/ui/label";
import { Controller, Control } from "react-hook-form";
import { RadioGroup, RadioGroupItem } from "../../../components/ui/radio-group";
import { Clock } from "lucide-react";

interface Props {
  control: Control<any, any>;
  errors: any;
}

export const ContractRoleSection: React.FC<Props> = ({ control, errors }) => {
  return (
    <div className="space-y-4 pt-4 border-t">
      <h3 className="text-slate-900 flex items-center gap-2">
        <Clock className="w-5 h-5" /> Contract Role Preference
      </h3>

      <div className="space-y-2">
        <Label>
          Are you ready for a Contract role?{" "}
          <span className="text-red-500">*</span>
        </Label>
        <Controller
          name="contractRole"
          control={control}
          rules={{ required: "Please select an option" }}
          render={({ field }) => (
            <RadioGroup
              value={field.value}
              onValueChange={field.onChange}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="yes" id="contract-yes" />
                <Label htmlFor="contract-yes" className="cursor-pointer">
                  Yes
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no" id="contract-no" />
                <Label htmlFor="contract-no" className="cursor-pointer">
                  No
                </Label>
              </div>
            </RadioGroup>
          )}
        />
        {errors.contractRole && (
          <p className="text-red-500 text-sm">{errors.contractRole.message}</p>
        )}
      </div>
    </div>
  );
};

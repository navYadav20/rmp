import { useForm } from "react-hook-form";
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
import { Switch } from "../../components/ui/switch";
import { toast } from "sonner";
import { Save, Mail, Lock, User } from "lucide-react";

interface UserData {
  id: number | string;
  name: string;
  email: string;
  role: string;
  status: "Active" | "Inactive";
  last_login: string | null;
  isActive?: boolean;
}

export interface UserUpdatePayload {
  id: string | number;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  newPassword?: string; // optional field
}

interface EditUserFormData {
  name: string;
  email: string;
  newPassword: string;
  confirmPassword: string;
  role: string;
  isActive: boolean;
}

interface EditUserFormProps {
  user: UserData;
  onSave: (updatedUser: UserUpdatePayload) => void;
  onCancel: () => void;
}

export function EditUserForm({ user, onSave, onCancel }: EditUserFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<EditUserFormData>({
    defaultValues: {
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive ?? user.status === "Active",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const role = watch("role");
  const isActive = watch("isActive");
  const newPassword = watch("newPassword");

  const onSubmit = (data: EditUserFormData) => {
    // If password is being changed, validate it
    if (data.newPassword) {
      if (data.newPassword !== data.confirmPassword) {
        toast.error("Passwords do not match");
        return;
      }

      if (data.newPassword.length < 8) {
        toast.error("Password must be at least 8 characters long");
        return;
      }
    }

    // payload for parent component
    const updatedData: UserUpdatePayload = {
      id: user.id,
      name: data.name,
      email: data.email,
      role: data.role,
      isActive: data.isActive,
      newPassword: data.newPassword,
    };

    onSave(updatedData);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="edit-name">Full Name *</Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            id="edit-name"
            placeholder="Enter full name"
            className={`pl-10 ${errors.name ? "border-red-500" : ""}`}
            {...register("name", { required: "Name is required" })}
          />
        </div>
        {errors.name && (
          <p className="text-red-500 text-sm">{errors.name.message}</p>
        )}
      </div>

      {/* Email */}
      <div className="space-y-2">
        <Label htmlFor="edit-email">Email Address *</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            id="edit-email"
            type="email"
            placeholder="user@axim.com"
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

      {/* Password Change Section */}
      <div className="space-y-4 pt-4 border-t">
        <h4 className="text-slate-900">Change Password (Optional)</h4>

        {/* New Password */}
        <div className="space-y-2">
          <Label htmlFor="edit-new-password">New Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              id="edit-new-password"
              type="password"
              placeholder="Leave blank to keep current password"
              className={`pl-10 ${errors.newPassword ? "border-red-500" : ""}`}
              {...register("newPassword", {
                minLength: {
                  value: 8,
                  message: "Password must be at least 8 characters",
                },
              })}
            />
          </div>
          {errors.newPassword && (
            <p className="text-red-500 text-sm">{errors.newPassword.message}</p>
          )}
        </div>

        {/* Confirm New Password */}
        {newPassword && (
          <div className="space-y-2">
            <Label htmlFor="edit-confirm-password">Confirm New Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                id="edit-confirm-password"
                type="password"
                placeholder="Re-enter new password"
                className={`pl-10 ${
                  errors.confirmPassword ? "border-red-500" : ""
                }`}
                {...register("confirmPassword", {
                  validate: (value) =>
                    !newPassword ||
                    value === newPassword ||
                    "Passwords do not match",
                })}
              />
            </div>
            {errors.confirmPassword && (
              <p className="text-red-500 text-sm">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Role */}
      <div className="space-y-2 pt-4 border-t">
        <Label htmlFor="edit-role">Role *</Label>
        <Select
          value={role}
          onValueChange={(value: string) => setValue("role", value)}
        >
          <SelectTrigger id="edit-role">
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Recruiter">Recruiter</SelectItem>
            <SelectItem value="Admin">Admin</SelectItem>
          </SelectContent>
        </Select>
        <input
          type="hidden"
          {...register("role", {
            required: "Role is required",
          })}
        />
        {errors.role && (
          <p className="text-red-500 text-sm">{errors.role.message}</p>
        )}
      </div>

      {/* Is Active */}
      <div className="flex items-center justify-between space-y-2 p-4 border rounded-lg">
        <div className="space-y-0.5">
          <Label htmlFor="edit-is-active">Active Status</Label>
          <p className="text-sm text-slate-500">
            Allow this user to access the portal
          </p>
        </div>
        <Switch
          id="edit-is-active"
          checked={isActive}
          onCheckedChange={(checked: boolean) => setValue("isActive", checked)}
        />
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

import { useForm } from "react-hook-form@7.55.0";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Switch } from "../../components/ui/switch";
import { toast } from "sonner@2.0.3";
import { UserPlus, Mail, Lock, User } from "lucide-react";

interface AddUserFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
  isActive: boolean;
}

interface AddUserFormProps {
  onSave: (userData: {
    id: string;
    name: string;
    email: string;
    role: string;
    isActive: boolean;
    lastLogin: Date | null;
  }) => void;
  onCancel: () => void;
}

export function AddUserForm({ onSave, onCancel }: AddUserFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<AddUserFormData>({
    defaultValues: {
      isActive: true,
      role: "recruiter",
    },
  });

  const role = watch("role");
  const isActive = watch("isActive");
  const password = watch("password");

  const onSubmit = (data: AddUserFormData) => {
    // Validate password match
    if (data.password !== data.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    // Validate password strength
    if (data.password.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return;
    }

    // Create new user object
    const newUser = {
      id: crypto.randomUUID(),
      name: data.name,
      email: data.email,
      role: data.role,
      isActive: data.isActive,
      lastLogin: null,
    };

    onSave(newUser);
    toast.success("User created successfully!");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="add-name">Full Name *</Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            id="add-name"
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
        <Label htmlFor="add-email">Email Address *</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            id="add-email"
            type="email"
            placeholder="user@example.com"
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

      {/* Password */}
      <div className="space-y-2">
        <Label htmlFor="add-password">Password *</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            id="add-password"
            type="password"
            placeholder="Minimum 8 characters"
            className={`pl-10 ${errors.password ? "border-red-500" : ""}`}
            {...register("password", {
              required: "Password is required",
              minLength: {
                value: 8,
                message: "Password must be at least 8 characters",
              },
            })}
          />
        </div>
        {errors.password && (
          <p className="text-red-500 text-sm">{errors.password.message}</p>
        )}
      </div>

      {/* Confirm Password */}
      <div className="space-y-2">
        <Label htmlFor="add-confirm-password">Confirm Password *</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            id="add-confirm-password"
            type="password"
            placeholder="Re-enter password"
            className={`pl-10 ${errors.confirmPassword ? "border-red-500" : ""}`}
            {...register("confirmPassword", {
              required: "Please confirm your password",
              validate: (value) =>
                value === password || "Passwords do not match",
            })}
          />
        </div>
        {errors.confirmPassword && (
          <p className="text-red-500 text-sm">{errors.confirmPassword.message}</p>
        )}
      </div>

      {/* Role */}
      <div className="space-y-2">
        <Label htmlFor="add-role">Role *</Label>
        <Select
          value={role}
          onValueChange={(value) => setValue("role", value)}
        >
          <SelectTrigger id="add-role">
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="recruiter">Recruiter</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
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
          <Label htmlFor="add-is-active">Active Status</Label>
          <p className="text-sm text-slate-500">
            Allow this user to access the portal
          </p>
        </div>
        <Switch
          id="add-is-active"
          checked={isActive}
          onCheckedChange={(checked) => setValue("isActive", checked)}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-6 border-t">
        <Button type="submit" className="flex-1">
          <UserPlus className="w-4 h-4 mr-2" />
          Create User
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

"use client";
import { useForm, SubmitHandler, type Resolver, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import apiClient from "../../../lib/apiClient"; //  axios client
import { useState, useMemo } from "react";
import { toast, Toaster } from "react-hot-toast";
import Link from "next/link";
import { ArrowLeft, X, Check } from "lucide-react";
import SkillSelector from "../components/SkillSelector";


//  Define form schema with Zod
const schema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  address: z.string().optional(),
  workExperienceYears: z.coerce.number().min(0, "Must be a positive number").optional(),
  skills: z.array(z.string()).optional(),
  gender: z.string().optional(),
  resume: z.any().refine((files) => files?.length == 1, "A PDF resume is required."),
  
});

type FormFields = z.infer<typeof schema>;

export default function ApplyPage() {
  const [isParsing, setIsParsing] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormFields>({
    resolver: zodResolver(schema) as Resolver<FormFields>,
    defaultValues: {
      skills: [],
    }
  });

  //  Handle Resume Parsing (Auto-fill) 
  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    toast.loading("Parsing resume...");
    const formData = new FormData();
    formData.append("file", file);

    try {
      // Call the PUBLIC /parse-resume endpoint
      const res = await apiClient.post("/api/v1/parse-resume", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      const { email, phone, name } = res.data; // Use 'name' from your spaCy parser
      
      if (email) setValue("email", email);
      if (phone) setValue("phone", phone);
      if (name) {
         // Try to split name into first and last
         const nameParts = name.split(' ');
         if (nameParts.length > 1) {
           setValue("firstName", nameParts[0]);
           setValue("lastName", nameParts.slice(1).join(' '));
         } else {
           setValue("firstName", name);
         }
      }

      toast.dismiss();
      toast.success("Resume parsed!");
    } catch (error) {
      toast.dismiss();
      toast.error("Could not parse resume.");
    } finally {
      setIsParsing(false);
    }
  };

  //  Handle Final Form Submission 
  const onSubmit: SubmitHandler<FormFields> = async (data) => {
    const formData = new FormData();
    formData.append("first_name", data.firstName);
    formData.append("last_name", data.lastName);
    formData.append("email", data.email);
    if (data.phone) formData.append("phone", data.phone);
    if (data.address) formData.append("address", data.address);
    if (data.workExperienceYears) formData.append("work_experience_years", String(data.workExperienceYears));
    formData.append("file", data.resume[0]);
    
    if (data.skills && data.skills.length > 0) {
      formData.append("skills", data.skills.join(',')); // Send as comma-separated string
    }
    if (data.gender) {
      formData.append("gender", data.gender);
    }

    toast.loading("Submitting application...");

    try {
      // Call the PUBLIC /submit-application endpoint
      await apiClient.post("/api/v1/submit-application", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.dismiss();
      toast.success("Application submitted! Thank you.");
      // todo: redirect to a "thank you" page
    } catch (error) {
      toast.dismiss();
      toast.error("Submission failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <Toaster position="top-center" />
      <div className="relative mx-auto w-full max-w-3xl rounded-lg bg-white p-8 shadow-xl md:p-12">
        <Link href="/" className="absolute -top-10 left-0 flex items-center text-sm font-medium text-gray-600 hover:text-blue-600">
          <ArrowLeft size={20} className="mr-1" />
          Back to Home
        </Link>
        <h1 className="mb-2 text-3xl font-bold text-gray-800">Job Application</h1>
        <p className="mb-8 text-gray-600">Please fill out the form below to apply.</p>
        
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
          {/* Resume Uploader */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Upload Resume (PDF only)
            </label>
            <input
              type="file"
              {...register("resume")}
              onChange={handleResumeUpload}
              disabled={isParsing}
              accept=".pdf"
              className="block w-full text-sm text-gray-500
                file:mr-4 file:rounded-md file:border-0
                file:bg-blue-50 file:px-4 file:py-2
                file:text-sm file:font-semibold file:text-blue-700
                hover:file:bg-blue-100"
            />
            {errors.resume && <p className="mt-1 text-sm text-red-600">{errors.resume.message as string}</p>}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">First Name</label>
              <input {...register("firstName")} placeholder="Jane" className="w-full rounded-md border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {errors.firstName && <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Last Name</label>
              <input {...register("lastName")} placeholder="Doe" className="w-full rounded-md border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {errors.lastName && <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>}
            </div>
          </div>
          
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Email</label>
              <input {...register("email")} placeholder="jane.doe@example.com" type="email" className="w-full rounded-md border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Phone</label>
              <input {...register("phone")} placeholder="(+91) 98456-78910" className="w-full rounded-md border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Address (Optional)</label>
            <input {...register("address")} placeholder="123 , City, State" className="w-full rounded-md border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Years of Experience (Optional)</label>
            <input {...register("workExperienceYears")} type="number" placeholder="5" className="w-full rounded-md border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {errors.workExperienceYears && <p className="mt-1 text-sm text-red-600">{errors.workExperienceYears.message}</p>}
          </div>

          {/* SKILLS FIELD  */}
          <div>
            <Controller
              control={control}
              name="skills"
              render={({ field }) => (
                <SkillSelector
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            {errors.skills && <p className="mt-1 text-sm text-red-600">{errors.skills.message as string}</p>}
          </div>

          {/*  GENDER FIELD  */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Gender (Optional)</label>
            <select
              {...register("gender")}
              className="w-full rounded-md border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">Select...</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
            {errors.gender && <p className="mt-1 text-sm text-red-600">{errors.gender.message}</p>}
          </div>

          <button type="submit" disabled={isSubmitting || isParsing} className="w-full rounded-md bg-blue-600 p-4 text-lg font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400">
            {isSubmitting ? "Submitting..." : (isParsing ? "Parsing..." : "Submit Application")}
          </button>
        </form>
      </div>
    </div>
  );
}


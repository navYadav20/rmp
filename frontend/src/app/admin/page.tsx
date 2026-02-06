"use client";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import apiClient from "../../../lib/apiClient";
import { Toaster, toast } from "react-hot-toast";
import { LogOut, Loader2, Download } from "lucide-react";

// Define type for the Application data
interface Application {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  address: string | null;
  work_experience_years: number | null;
  skills: string | null;
  gender: string | null;
  resume_file_path: string; // This is the local path from the backend
}

//  Define type for our session
interface CustomSession {
  accessToken?: string;
}

export default function AdminDashboard() {
  // Protect the page and get the session
  const { data: session, status } = useSession({
    required: true, // Redirects to sign-in (our homepage) if not logged in
    onUnauthenticated() {
      router.push('/');
    },
  });
  const router = useRouter();
  
  //  State for applications and loading
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  //  Fetch data when component mounts
  useEffect(() => {
    if (status === "authenticated") {
      const fetchApplications = async () => {
        try {
          // Get token from the session
          const token = (session as CustomSession)?.accessToken;
          if (!token) {
            toast.error("Authentication token not found.");
            setIsLoading(false);
            return;
          }

          // Fetch protected data WITH the token
          const res = await apiClient.get("/api/v1/admin/applications", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          setApplications(res.data);
        } catch (error) {
          console.error("Failed to fetch applications", error);
          toast.error("Failed to fetch applications.");
        } finally {
          setIsLoading(false);
        }
      };
      
      fetchApplications();
    }
  }, [status, session]); 

  const handleLogout = () => {
    signOut({ callbackUrl: '/' }); // On logout, go to homepage
  };

  //  Handle resume link
  const getResumeFileName = (path: string) => {
    // This splits the path and returns just "filename.pdf"
    return path.split(/[\\/]/).pop() || path;
  }

  // Show loading spinner
  if (isLoading || status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Loader2 size={48} className="animate-spin text-blue-600" />
      </div>
    );
  }

  //  Render the dashboard
  return (
    <>
      <Toaster position="top-center" />
      <div className="min-h-screen bg-gray-100">
        <header className="bg-white shadow-sm">
          <div className="mx-auto flex max-w-7xl items-center justify-between p-4 sm:px-6 lg:px-8">
            <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
            <button
              onClick={handleLogout}
              className="flex items-center rounded-md bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-200"
            >
              <LogOut size={16} className="mr-2" />
              Logout
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-4 sm:px-6 lg:px-8">
          <h2 className="text-xl font-semibold text-gray-700">
            Submitted Applications ({applications.length})
          </h2>
          
          <div className="mt-6 overflow-x-auto rounded-lg bg-white shadow">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">YoE</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Resume</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Gender</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Resume</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {applications.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      No applications submitted yet.
                    </td>
                  </tr>
                ) : (
                  applications.map((app) => (
                    <tr key={app.id} className="hover:bg-gray-50">
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">{app.first_name} {app.last_name}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{app.phone || 'N/A'}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{app.email}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{app.work_experience_years !== null ? app.work_experience_years : 'N/A'}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{app.skills || 'N/A'}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{app.gender || 'N/A'}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm">
                        <a
                          href={`${process.env.NEXT_PUBLIC_API_URL}/uploads/resumes/${getResumeFileName(app.resume_file_path)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          <Download size={14} className="mr-1.5" />
                          Download
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </>
  );
}

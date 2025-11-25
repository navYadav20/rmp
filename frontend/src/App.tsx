import { useState, useEffect } from "react";
import { JobSeekerForm } from "./components/RegisterCandidate/JobSeekerForm";
import { CVSearchScreen } from "./components/SearchCV/CVSearchScreen";
import { UserManagementScreen } from "./components/UserManagementScreen";
import { LoginScreen } from "./components/LoginScreen";
import { Jobs } from "./components/jobs/Jobs";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { UserPlus, Search, Users, LogOut, Briefcase } from "lucide-react";
import { Button } from "./components/ui/button";
import { toast } from "sonner";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [userRole, setUserRole] = useState("");

  // Check for existing session on mount
  useEffect(() => {
    const storedEmail = localStorage.getItem("userEmail");
    const storedRole = localStorage.getItem("userRole");

    if (storedEmail && storedRole) {
      setIsAuthenticated(true);
      setUserEmail(storedEmail);
      setUserRole(storedRole);
    }
  }, []);

  const handleLoginSuccess = () => {
    const email = localStorage.getItem("userEmail");
    const role = localStorage.getItem("userRole");

    if (email && role) {
      setIsAuthenticated(true);
      setUserEmail(email);
      setUserRole(role);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");
    sessionStorage.clear();
    setIsAuthenticated(false);
    setUserEmail("");
    setUserRole("");
    toast.success("Logged out successfully");
  };

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  // Show main application if authenticated
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="text-center flex-1">
            <h1 className="text-slate-900 mb-2">Recruitment Management System</h1>
            <p className="text-slate-600">Streamline your hiring process with our comprehensive platform</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-slate-700">{userEmail}</p>
              <p className="text-xs text-slate-500 capitalize">{userRole}</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>

        <Tabs defaultValue="search" className="w-full">
          <TabsList className="grid w-full max-w-4xl mx-auto grid-cols-4 mb-8">
            <TabsTrigger value="search" className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              Search CVs
            </TabsTrigger>
            <TabsTrigger value="register" className="flex items-center gap-2">
              <UserPlus className="w-4 h-4" />
              Register Candidate
            </TabsTrigger>
            <TabsTrigger value="jobs" className="flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              Job Postings
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              User Management
            </TabsTrigger>
          </TabsList>

          <TabsContent value="search">
            <CVSearchScreen />
          </TabsContent>

          <TabsContent value="register">
            <div className="max-w-4xl mx-auto">
              <JobSeekerForm />
            </div>
          </TabsContent>

          <TabsContent value="jobs">
            <Jobs />
          </TabsContent>

          <TabsContent value="users">
            <UserManagementScreen />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
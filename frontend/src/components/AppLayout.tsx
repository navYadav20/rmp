// src/components/AppLayout.tsx
import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Briefcase, LogOut, Search, UserPlus, Users } from "lucide-react";
import { Button } from "./ui/button";

const AppLayout: React.FC = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  const linkBase =
    "px-3 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-2";
  const linkInactive = "text-slate-600 hover:bg-slate-100 hover:text-slate-900";
  const linkActive = "bg-blue-600 text-white";
  const isAdmin = user?.role?.toLowerCase() === "admin";

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-white to-slate-50">
      {/* Header (sticky) - ensure it sits in the viewport's scroll container (no ancestor should clip/transform it) */}
      <div className="w-full sticky top-0 left-0 right-0 z-50 bg-white/75 backdrop-blur-sm shadow-sm border-b">
        {/* Header */}
        {/* Using fixed positioning provides more consistent behavior across browsers; if you prefer sticky, we can revert */}
        <header>
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-4">
              <div className="elementor-widget-container">
                <img
                  width="55"
                  height="33"
                  src="https://aximdigitech.com/wp-content/uploads/2025/10/Digitech-1-e1760853971818.png"
                  className="attachment-large size-large wp-image-3272"
                  alt=""
                />
              </div>
              <div className="elementor-widget-container">
                <img
                  width="135"
                  height="75"
                  src="https://aximdigitech.com/wp-content/uploads/2025/10/Digitech-1-1.png"
                  className="attachment-large size-large wp-image-3273"
                  alt=""
                />
              </div>
              {/* <span className="text-lg font-semibold">Axim-RMS Panel</span> */}

              <nav className="flex items-center gap-2">
                <NavLink
                  to="/search-cvs"
                  className={({ isActive }) =>
                    `${linkBase} ${isActive ? linkActive : linkInactive}`
                  }
                >
                  <Search className="w-4 h-4" />
                  Search CVs
                </NavLink>

                <NavLink
                  to="/submit-application"
                  className={({ isActive }) =>
                    `${linkBase} ${isActive ? linkActive : linkInactive}`
                  }
                >
                  <UserPlus className="w-4 h-4" />
                  Submit Application
                </NavLink>

                <NavLink
                  to="/job-posting"
                  className={({ isActive }) =>
                    `${linkBase} ${isActive ? linkActive : linkInactive}`
                  }
                >
                  <Briefcase className="w-4 h-4" />
                  Job Postings
                </NavLink>

                {isAdmin && (
                  <NavLink
                    to="/user-management"
                    className={({ isActive }) =>
                      `${linkBase} ${isActive ? linkActive : linkInactive}`
                    }
                  >
                    <Users className="w-4 h-4" />
                    User Management
                  </NavLink>
                )}
              </nav>
            </div>

            <div className="flex items-center gap-2 md:gap-3 ml-auto">
              <span className="text-sm text-slate-600">
                {user?.name || user?.email}
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </header>
      </div>

      {/* Main content: add top padding to prevent content being hidden under the sticky header */}
      <main className="flex-1 pt-12 md:pt-16">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AppLayout;

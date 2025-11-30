// src/components/AppLayout.tsx
import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { LogOut } from "lucide-react";
import { Button } from "./ui/button";

const AppLayout: React.FC = () => {
    const { user, logout } = useAuth();

    const handleLogout = async () => {
        await logout();
    };

    const linkBase =
        "px-3 py-2 text-sm font-medium rounded-md transition-colors";
    const linkInactive = "text-slate-600 hover:bg-slate-100 hover:text-slate-900";
    const linkActive = "bg-blue-600 text-white";

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <header className="flex items-center justify-between px-6 py-3 border-b bg-white">
                    <div className="flex items-center gap-4">
                        <span className="text-lg font-semibold">Axim-Recruitment Panel</span>

                        <nav className="flex items-center gap-2">
                            <NavLink
                                to="/search-cvs"
                                className={({ isActive }) =>
                                    `${linkBase} ${isActive ? linkActive : linkInactive}`
                                }
                            >
                                Search CV&apos;s
                            </NavLink>

                            <NavLink
                                to="/submit-application"
                                className={({ isActive }) =>
                                    `${linkBase} ${isActive ? linkActive : linkInactive}`
                                }
                            >
                                Submit Application
                            </NavLink>

                            <NavLink
                                to="/job-posting"
                                className={({ isActive }) =>
                                    `${linkBase} ${isActive ? linkActive : linkInactive}`
                                }
                            >
                                Job Posting
                            </NavLink>

                            <NavLink
                                to="/user-management"
                                className={({ isActive }) =>
                                    `${linkBase} ${isActive ? linkActive : linkInactive}`
                                }
                            >
                                User Management
                            </NavLink>
                        </nav>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="text-sm text-slate-600">
                            {user?.name || user?.email}
                        </span>
                        <Button variant="outline" size="sm" onClick={handleLogout}>
                            <LogOut className="w-4 h-4 mr-2" />
                            Logout
                        </Button>
                    </div>
                </header>

                {/* Main content */}
                <main className="flex-1 p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AppLayout;

import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./auth/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { LoginScreen as LoginPage } from "./pages/login/LoginScreen";
import { JobSeekerForm } from "./pages/RegisterCandidate/JobSeekerForm";
import { CVSearchScreen } from "./pages/SearchCV/CVSearchScreen";
import { UserManagementScreen } from "./pages/user/UserManagementScreen";
import { Jobs } from "./pages/jobs/Jobs";
import NotFound from "./pages/NotFound.jsx";
import AppLayout from "./components/AppLayout.js";
import { Toaster } from "./components/ui/sonner";

const App = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <>
      <Routes>
        {/* public route for candidates */}
        <Route path="/apply" element={<JobSeekerForm />} />

        {/* Root redirect */}
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Navigate to="/search-cvs" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Public login */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/search-cvs" replace />
            ) : (
              <LoginPage />
            )
          }
        />

        {/* Protected area with layout */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/search-cvs" element={<CVSearchScreen />} />
            <Route path="/submit-application" element={<JobSeekerForm />} />
            <Route path="/job-posting" element={<Jobs />} />
            <Route path="/user-management" element={<UserManagementScreen />} />
          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      <Toaster />
    </>
  );
};

export default App;

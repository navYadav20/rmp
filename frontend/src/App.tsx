import React from "react";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";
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
import { PublicJobPage } from "./pages/PublicApplication/PublicJobPage";

// admin route guard
const AdminRoute = () => {
  const { user } = useAuth();

  // check if role is admin
  if (user?.role?.toLowerCase() !== "admin") {
    return <Navigate to="/search-cvs" replace />;
  }

  return <Outlet />;
};

const App = () => {
  const { isAuthenticated, loading } = useAuth();

  // disable loading to show the error messages
  // if (loading) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center">
  //       <p>Loading...</p>
  //     </div>
  //   );
  // }

  return (
    <>
      <Routes>
        {/* public route for candidates */}
        {/* <Route path="/submit-job" element={<JobSeekerForm />} /> */}
        <Route path="/submit-job" element={<PublicJobPage />} />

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
            <Route element={<AdminRoute />}>
              <Route
                path="/user-management"
                element={<UserManagementScreen />}
              />
            </Route>
          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      <Toaster position="top-center" richColors />
    </>
  );
};

export default App;

// src/auth/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    // Try to restore from localStorage (optional)
    const stored = localStorage.getItem("auth_user");
    return stored ? JSON.parse(stored) : null;
  });

  // Save to localStorage when user changes
  useEffect(() => {
    if (user) {
      localStorage.setItem("auth_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("auth_user");
    }
  }, [user]);

  // TODO: replace with real API call
  const login = async (email, password) => {
    // Example fake validation
    if (!email || !password) {
      throw new Error("Email and password are required");
    }

    // Here you’d call your backend:
    // const res = await axios.post("/api/login", { email, password });
    // setUser(res.data.user);
    
    // Mock credentials for demo (in production, this would be handled by backend)
    const mockUsers = [
      { email: "admin@example.com", password: "admin123", role: "admin" },
      { email: "recruiter@example.com", password: "recruiter123", role: "recruiter" },
    ];
    const user = mockUsers.find(
      (u) => u.email === email && u.password === password
    );

    if (user) {
      toast.success(`Welcome back! Logged in as ${user.role}`);
      localStorage.setItem("userEmail", email);
      localStorage.setItem("userRole", user.role);
      setUser(user);
    } else {
      toast.error("Invalid email or password");
    }
  };

  const logout = () => {
    setUser(null);
  };

  const value = { user, login, logout, isAuthenticated: !!user };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);

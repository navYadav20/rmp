// src/auth/AuthContext.tsx
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import api from "../api";

// define the User Data Shape
interface User {
  id: string | number;
  name: string;
  email: string;
  role: string;
  [key: string]: any;
}

// define the context shape
interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
  setAuth: (userData: User, token: string) => void;
}

// initialize context
const AuthContext = createContext<AuthContextType | null>(null);

// define Props for the provider
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem("auth_user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [loading, setLoading] = useState<boolean>(false);

  // save to localStorage when user changes
  useEffect(() => {
    if (user) {
      localStorage.setItem("auth_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("auth_user");
    }
  }, [user]);

  // implement the setAuth helper function
  const setAuth = (userData: User, token: string) => {
    localStorage.setItem("auth_token", token);
    localStorage.setItem("auth_user", JSON.stringify(userData));
    setUser(userData);
  };

  // Login function
  const login = async (email: string, password: string): Promise<User> => {
    if (!email || !password) {
      throw new Error("Email and password are required");
    }

    try {
      setLoading(true);
      const response = await api.post("/auth/login", { email, password });

      const { token, user: userData } = response.data;
      setAuth(userData, token);

      // save to local storage
      localStorage.setItem("auth_token", token);
      localStorage.setItem("auth_user", JSON.stringify(userData));

      // Update state
      setUser(userData);

      // return user data to LoginScreen
      return userData;
    } catch (error) {
      console.error("Login Flow Error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    setUser(null);
    window.location.href = "/login";
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    setAuth,
    isAuthenticated: !!user,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Updated hook with null check
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};

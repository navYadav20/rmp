import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { authConfig } from "../config/auth";

export interface AuthRequest extends Request {
  user?: {
    id: number;
    role: string;
    email: string;
  };
}

export const authenticateToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ message: "Access Denied: No token provided" });
  }

  try {
    const decoded = jwt.verify(token, authConfig.jwtSecret) as any;
    req.user = decoded;
    next(); // token is valid, proceed to the controller
  } catch (error) {
    return res.status(403).json({ message: "Invalid or Expired Token" });
  }
};

// middleware to check for specific roles (e.g., only Admin)
export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (req.user?.role !== "Admin") {
    return res.status(403).json({ message: "Access Denied: Admins only" });
  }
  next();
};

import dotenv from "dotenv";

dotenv.config();

export const authConfig = {
  jwtSecret: process.env.JWT_SECRET || "super_secret_fallback_key_change_this",
  jwtExpiresIn: "24h", 
  saltRounds: 10, // Cost factor for bcrypt hashing
};
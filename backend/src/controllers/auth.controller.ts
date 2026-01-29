import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import pool from "../config/db";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import { authConfig } from "../config/auth";
import { transporter, mailOptions } from "../config/mail";
import otpGenerator from "otp-generator";

// api 1 register new user
export const registerUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;

    const [existing] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM users WHERE email = ?",
      [email],
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, authConfig.saltRounds);

    // insert into DB
    // Default role is 'recruiter' if not specified
    const userRole = role === "Admin" ? "Admin" : "Recruiter";

    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, 'Active')",
      [name, email, hashedPassword, userRole],
    );

    res.status(201).json({
      message: "User registered successfully",
      userId: result.insertId,
    });
  } catch (error: any) {
    console.error("Registration Error:", error);
    res.status(500).json({ message: "Server error during registration" });
  }
};

// api 2 login user
export const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // find user by email
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE email = ?",
      [email],
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user = rows[0];

    if (user.status !== "Active") {
      return res
        .status(403)
        .json({ message: "Account is inactive. Contact admin." });
    }

    // compare passwords
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // generate JWT Token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      authConfig.jwtSecret,
      { expiresIn: authConfig.jwtExpiresIn as SignOptions["expiresIn"] },
    );

    // update last login time
    await pool.query(
      "UPDATE users SET last_login = UTC_TIMESTAMP() WHERE id = ?",
      [user.id],
    );

    // send response
    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error: any) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
};

// api 4 send OTP for login
export const sendOtp = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE email = ?",
      [email],
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = rows[0];

    if (user.status.toLowerCase() !== "active") {
      return res
        .status(403)
        .json({ message: "Account is inactive. Contact admin." });
    }

    const otp = otpGenerator.generate(6, {
      upperCaseAlphabets: false,
      specialChars: false,
      lowerCaseAlphabets: false,
    });

    const expiresAt = new Date(Date.now() + 2 * 60 * 1000); // exp. - 2 mins from now

    await pool.query(
      "UPDATE users SET otp_code = ?, otp_expires_at = ? WHERE id = ?",
      [otp, expiresAt, user.id],
    );

    // send email
    await transporter.sendMail({
      ...mailOptions,
      to: email,
      subject: "Your Login OTP - Axim RMS",
      text: `Hello ${user.name}, Your OTP is: ${otp}. It expires in 2 minutes.`,
      html: `<p>Hello <b>${user.name}</b>, Your OTP for login is: <b>${otp}</b></p><p>It expires in 2 minutes.</p>`,
    });

    res.json({ message: "OTP sent successfully" });
  } catch (error: any) {
    console.error("Send OTP Error:", error);
    res
      .status(500)
      .json({ message: "Error sending OTP", error: error.message });
  }
};

// api 6 verify OTP and login
export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;

    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE email = ?",
      [email],
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = rows[0];

    if (!user.otp_code || user.otp_code !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    // check expiration
    const now = new Date();
    const expiry = new Date(user.otp_expires_at);

    if (now > expiry) {
      return res
        .status(400)
        .json({ message: "OTP has expired. Request a new one." });
    }

    // OTP valid -> generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      authConfig.jwtSecret,
      {
        expiresIn: authConfig.jwtExpiresIn as SignOptions["expiresIn"],
      },
    );

    await pool.query(
      "UPDATE users SET otp_code = NULL, otp_expires_at = NULL, last_login = UTC_TIMESTAMP() WHERE id = ?",
      [user.id],
    );

    // return data
    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error: any) {
    console.error("Verify OTP Error:", error);
    res.status(500).json({ message: "Error verifying OTP" });
  }
};

// api 7 get current user (protected route )
export const getMe = async (req: any, res: Response) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id, name, email, role, status, created_at FROM users WHERE id = ?",
      [req.user.id],
    );

    if (rows.length === 0)
      return res.status(404).json({ message: "User not found" });

    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Error fetching profile" });
  }
};

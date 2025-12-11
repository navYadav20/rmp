import { Request, Response } from "express";
import pool from "../config/db";
import bcrypt from "bcryptjs";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import { authConfig } from "../config/auth";

// get allusers - admin only
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id, name, email, role, status, last_login, created_at FROM users ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (error: any) {
    console.error("Get Users Error:", error);
    res.status(500).json({ message: "Error fetching users" });
  }
};

// create user - admin only
export const createUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role, isActive } = req.body;

    const [existing] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );
    if (existing.length > 0) {
      return res
        .status(400)
        .json({ message: "User with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, authConfig.saltRounds);
    const status = isActive ? "Active" : "Inactive";

    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)",
      [name, email, hashedPassword, role, status]
    );

    // return new user - w/o passwd
    res.status(201).json({
      id: result.insertId,
      name,
      email,
      role,
      status,
      last_login: null,
    });
  } catch (error: any) {
    console.error("Create User Error:", error);
    res.status(500).json({ message: "Error creating user" });
  }
};

// update user - admin only
export const updateUser = async (req: Request, res: Response) => {
  try {
    const userId = req.params.id;
    const { name, email, role, isActive, newPassword } = req.body;
    const status = isActive ? "Active" : "Inactive";

    if (newPassword && newPassword.trim() !== "") {
      const hashedPassword = await bcrypt.hash(
        newPassword,
        authConfig.saltRounds
      );
      await pool.query(
        "UPDATE users SET name=?, email=?, role=?, status=?, password_hash=? WHERE id=?",
        [name, email, role, status, hashedPassword, userId]
      );
    } else {
      await pool.query(
        "UPDATE users SET name=?, email=?, role=?, status=? WHERE id=?",
        [name, email, role, status, userId]
      );
    }

    res.json({ message: "User updated successfully" });
  } catch (error: any) {
    console.error("Update User Error:", error);
    res.status(500).json({ message: "Error updating user" });
  }
};

// delete user - admin only
export const deleteUser = async (req: Request, res: Response) => {
  try {
    await pool.query("DELETE FROM users WHERE id = ?", [req.params.id]);
    res.json({ message: "User deleted successfully" });
  } catch (error: any) {
    console.error("Delete User Error:", error);
    res.status(500).json({ message: "Error deleting user" });
  }
};

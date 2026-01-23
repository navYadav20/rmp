// backend/src/controllers/applicationNo.controller.ts
import { Request, Response } from "express";
import pool from "../config/db";
import { RowDataPacket } from "mysql2";

// API to search application numbers
export const searchApplicationNos = async (req: Request, res: Response) => {
  try {
    const query = req.query.q as string;

    if (!query || query.trim() === "") {
      return res.json([]);
    }

    const sql = `
      SELECT application_no 
      FROM applicants 
      WHERE application_no LIKE ? 
      LIMIT 8
    `;

    const [rows] = await pool.query<RowDataPacket[]>(sql, [`%${query}%`]);

    res.json(rows);
  } catch (error) {
    console.error("Error searching application numbers:", error);
    res.status(500).json([]);
  }
};

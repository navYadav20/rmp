// backend/src/controllers/education.controller.ts
import { Request, Response } from "express";
import pool from "../config/db";
import { RowDataPacket } from "mysql2";

export const searchEducation = async (req: Request, res: Response) => {
  try {
    const query = req.query.q as string;

    let sql = `
      SELECT id, name, category 
      FROM education_courses 
      WHERE is_active = 1 
    `;

    const params: any[] = [];

    if (query) {
      sql += ` AND (name LIKE ? OR synonyms LIKE ?) `;
      params.push(`%${query}%`, `%${query}%`);
    }

    sql += ` ORDER BY popularity DESC, name ASC LIMIT 16`;

    const [rows] = await pool.query<RowDataPacket[]>(sql, params);

    res.json(rows);
  } catch (error) {
    console.error("Error searching education:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

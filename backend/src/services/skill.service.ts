import pool from "../config/db";
import { RowDataPacket } from "mysql2";

export const searchSkillsInDb = async (query: string) => {
  // if (!query) {
  //   const sql = `
  //     SELECT id, name, category, synonyms
  //     FROM skills
  //     WHERE is_active = 1
  //     ORDER BY popularity DESC, name ASC
  //     LIMIT 5
  //   `;
  //   const [rows] = await pool.query<RowDataPacket[]>(sql);
  //   return rows;
  // }

  const sql = `
    SELECT id, name, category, synonyms 
    FROM skills 
    WHERE is_active = 1 
    AND (name LIKE ? OR synonyms LIKE ?)
    ORDER BY 
      CASE 
        WHEN name LIKE ? THEN 1  -- Exact match first
        WHEN name LIKE ? THEN 2  -- Starts with match second
        ELSE 3                   -- Synonyms/contains match last
      END,
      popularity DESC
    LIMIT 7
  `;

  const searchPattern = `%${query}%`;
  const startsWithPattern = `${query}%`;

  const [rows] = await pool.query<RowDataPacket[]>(sql, [
    searchPattern,
    searchPattern,
    query,
    startsWithPattern,
  ]);

  return rows;
};

export const getAllSkillsFromDb = async () => {
  const sql = `SELECT name FROM skills WHERE is_active = 1`;
  const [rows] = await pool.query<RowDataPacket[]>(sql);
  return rows.map((r) => r.name);
};

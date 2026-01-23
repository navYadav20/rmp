// backend/src/services/jobCode.service.ts

export async function generateJobCode(connection: any) {
  const year = new Date().getFullYear();
  const prefix = "AXIM";

  const [rows] = await connection.query(
    `
    SELECT MAX(CAST(SUBSTRING(job_code, 11, 4) AS UNSIGNED)) AS last_number
    FROM jobs
    WHERE job_code LIKE ?
    `,
    [`${prefix}-${year}-%`]
  );

  const nextNumber = (rows[0]?.last_number || 0) + 1;

  return `${prefix}-${year}-${String(nextNumber).padStart(4, "0")}`;
}

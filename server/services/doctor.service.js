import { pool } from "../db.js";

export async function getDoctors() {
  const result = await pool.query(
    "SELECT id, name, specialization FROM users WHERE role = 'doctor'"
  );
  return result.rows;
}

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import { AppError } from "../middleware/errorHandler.js";

export async function signupUser({ name, email, password }) {
  try {
    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'patient')",
      [name, email.toLowerCase(), hash]
    );
  } catch (error) {
    if (error.code === "23505") {
      throw new AppError(409, "Email already registered");
    }
    throw error;
  }
}

export async function loginUser({ email, password }) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email.toLowerCase(),
  ]);
  const user = result.rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new AppError(401, "Wrong email or password");
  }
  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
  return { token, name: user.name, role: user.role };
}

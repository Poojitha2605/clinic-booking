import "dotenv/config";
import express from "express";
import cors from "cors";
import { pool } from "./db.js";
import { authRouter } from "./auth.js";
import { bookingRouter } from "./booking.js";


const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api", bookingRouter);    

app.get("/api/health", (req, res) => {
  res.json({ message: "Clinic booking server is running" });
});
app.get("/", (req, res) => {
  res.send("Welcome to the Clinic Booking API");
});
app.get("/api/doctors", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, specialization FROM users WHERE role = 'doctor'"
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Could not load doctors" });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
import express from "express";
import { pool } from "./db.js";
import { requireRole } from "./middleware.js";

export const bookingRouter = express.Router();

function fail(res, error) {
  console.error(error.message);
  res.status(500).json({ message: "Something went wrong" });
}

// Doctor adds a slot
bookingRouter.post("/slots", requireRole("doctor"), async (req, res) => {
  const start = new Date(req.body?.startTime);
  if (!(start > new Date())) {
    return res.status(400).json({ message: "Give a future date and time" });
  }
  try {
    const result = await pool.query(
      "INSERT INTO slots (doctor_id, start_time) VALUES ($1, $2) RETURNING *",
      [req.user.id, start]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23505") return res.status(409).json({ message: "Slot already exists" });
    fail(res, error);
  }
});

// Free slots of one doctor
bookingRouter.get("/doctors/:id/slots", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.id, s.start_time FROM slots s
       WHERE s.doctor_id = $1 AND s.start_time > NOW()
       AND NOT EXISTS (SELECT 1 FROM appointments a WHERE a.slot_id = s.id AND a.status = 'booked')
       ORDER BY s.start_time`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (error) {
    fail(res, error);
  }
});

// Patient books a slot
bookingRouter.post("/appointments", requireRole("patient"), async (req, res) => {
  try {
    const result = await pool.query(
      `INSERT INTO appointments (slot_id, patient_id)
       SELECT id, $2 FROM slots WHERE id = $1 AND start_time > NOW()
       RETURNING *`,
      [req.body?.slotId, req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: "Slot not found" });
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23505") return res.status(409).json({ message: "Slot not available" });
    fail(res, error);
  }
});

// My appointments (patient or doctor)
bookingRouter.get("/appointments", requireRole(), async (req, res) => {
  const column = req.user.role === "doctor" ? "s.doctor_id" : "a.patient_id";
  try {
    const result = await pool.query(
      `SELECT a.id, a.status, s.start_time, d.name AS doctor, p.name AS patient
       FROM appointments a
       JOIN slots s ON s.id = a.slot_id
       JOIN users d ON d.id = s.doctor_id
       JOIN users p ON p.id = a.patient_id
       WHERE ${column} = $1 ORDER BY s.start_time`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    fail(res, error);
  }
});

// Patient cancels
bookingRouter.patch("/appointments/:id/cancel", requireRole("patient"), async (req, res) => {
  try {
    const result = await pool.query(
      "UPDATE appointments SET status = 'cancelled' WHERE id = $1 AND patient_id = $2 RETURNING *",
      [req.params.id, req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: "Appointment not found" });
    res.json(result.rows[0]);
  } catch (error) {
    fail(res, error);
  }
});
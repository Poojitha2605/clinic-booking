import { pool } from "../db.js";
import { AppError } from "../middleware/errorHandler.js";

export async function createSlot(doctorId, startTime) {
  try {
    const result = await pool.query(
      "INSERT INTO slots (doctor_id, start_time) VALUES ($1, $2) RETURNING *",
      [doctorId, startTime]
    );
    return result.rows[0];
  } catch (error) {
    if (error.code === "23505") {
      throw new AppError(409, "Slot already exists");
    }
    throw error;
  }
}

export async function getDoctorFreeSlots(doctorId) {
  const result = await pool.query(
    `SELECT s.id, s.start_time FROM slots s
     WHERE s.doctor_id = $1 AND s.start_time > NOW()
     AND NOT EXISTS (SELECT 1 FROM appointments a WHERE a.slot_id = s.id AND a.status = 'booked')
     ORDER BY s.start_time`,
    [doctorId]
  );
  return result.rows;
}

export async function bookAppointment(slotId, patientId) {
  try {
    const result = await pool.query(
      `INSERT INTO appointments (slot_id, patient_id)
       SELECT id, $2 FROM slots WHERE id = $1 AND start_time > NOW()
       RETURNING *`,
      [slotId, patientId]
    );
    if (!result.rows[0]) {
      throw new AppError(404, "Slot not found");
    }
    return result.rows[0];
  } catch (error) {
    if (error.code === "23505") {
      throw new AppError(409, "Slot not available");
    }
    throw error;
  }
}

export async function getMyAppointments(userId, role) {
  const column = role === "doctor" ? "s.doctor_id" : "a.patient_id";
  const result = await pool.query(
    `SELECT a.id, a.status, s.start_time, d.name AS doctor, p.name AS patient
     FROM appointments a
     JOIN slots s ON s.id = a.slot_id
     JOIN users d ON d.id = s.doctor_id
     JOIN users p ON p.id = a.patient_id
     WHERE ${column} = $1 ORDER BY s.start_time`,
    [userId]
  );
  return result.rows;
}

export async function cancelAppointment(appointmentId, patientId) {
  const result = await pool.query(
    "UPDATE appointments SET status = 'cancelled' WHERE id = $1 AND patient_id = $2 RETURNING *",
    [appointmentId, patientId]
  );
  if (!result.rows[0]) {
    throw new AppError(404, "Appointment not found");
  }
  return result.rows[0];
}

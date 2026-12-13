import express from "express";
import {
  createSlot,
  getDoctorSlots,
  bookAppointment,
  getAppointments,
  cancelAppointment,
} from "../controllers/booking.controller.js";
import { requireRole } from "../middleware/auth.js";
import {
  validate,
  createSlotSchema,
  bookAppointmentSchema,
} from "../middleware/validate.js";

export const bookingRouter = express.Router();

// Doctor adds a slot
bookingRouter.post("/slots", requireRole("doctor"), validate(createSlotSchema), createSlot);

// Free slots of one doctor
bookingRouter.get("/doctors/:id/slots", getDoctorSlots);

// Patient books a slot
bookingRouter.post(
  "/appointments",
  requireRole("patient"),
  validate(bookAppointmentSchema),
  bookAppointment
);

// My appointments (patient or doctor)
bookingRouter.get("/appointments", requireRole(), getAppointments);

// Patient cancels
bookingRouter.patch(
  "/appointments/:id/cancel",
  requireRole("patient"),
  cancelAppointment
);

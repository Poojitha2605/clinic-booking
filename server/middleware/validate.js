import { z } from "zod";
import { AppError } from "./errorHandler.js";

export const signupSchema = z.object({
  name: z
    .string({ error: "Name, email and a password of 8+ characters are required" })
    .trim()
    .min(1, "Name is required")
    .max(100, "Name is too long"),
  email: z
    .string({ error: "Name, email and a password of 8+ characters are required" })
    .trim()
    .email("Valid email is required")
    .toLowerCase(),
  password: z
    .string({ error: "Name, email and a password of 8+ characters are required" })
    .min(8, "Password must be at least 8 characters"),
});

export const loginSchema = z.object({
  email: z
    .string({ error: "Email and password are required" })
    .trim()
    .email("Valid email is required")
    .toLowerCase(),
  password: z
    .string({ error: "Email and password are required" })
    .min(1, "Password is required"),
});

export const createSlotSchema = z.object({
  startTime: z
    .union([z.string().min(1, "Give a future date and time"), z.date()], {
      error: "Give a future date and time",
    })
    .transform((val) => (val instanceof Date ? val : new Date(val)))
    .refine((date) => !Number.isNaN(date.getTime()), "Invalid date and time")
    .refine((date) => date > new Date(), "Give a future date and time"),
});

export const bookAppointmentSchema = z.object({
  slotId: z.union(
    [
      z.number().int().positive("Invalid slot ID"),
      z.string().trim().min(1, "Slot ID is required"),
    ],
    { error: "Slot ID is required" }
  ),
});

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      const message = result.error.issues[0]?.message || "Invalid request data";
      return next(new AppError(400, message));
    }
    req.body = result.data;
    next();
  };
}

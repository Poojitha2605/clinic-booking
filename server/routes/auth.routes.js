import express from "express";
import { signup, login } from "../controllers/auth.controller.js";
import { loginLimiter } from "../middleware/rateLimit.js";
import {
  validate,
  signupSchema,
  loginSchema,
} from "../middleware/validate.js";

export const authRouter = express.Router();

authRouter.post("/signup", validate(signupSchema), signup);
authRouter.post("/login", loginLimiter, validate(loginSchema), login);

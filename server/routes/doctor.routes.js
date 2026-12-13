import express from "express";
import { listDoctors } from "../controllers/doctor.controller.js";

export const doctorRouter = express.Router();

doctorRouter.get("/", listDoctors);

import { getDoctors } from "../services/doctor.service.js";

export async function listDoctors(req, res, next) {
  try {
    const doctors = await getDoctors();
    res.json(doctors);
  } catch (error) {
    next(error);
  }
}

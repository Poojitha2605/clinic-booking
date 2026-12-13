import * as bookingService from "../services/booking.service.js";

export async function createSlot(req, res, next) {
  try {
    const slot = await bookingService.createSlot(req.user.id, req.body.startTime);
    res.status(201).json(slot);
  } catch (error) {
    next(error);
  }
}

export async function getDoctorSlots(req, res, next) {
  try {
    const slots = await bookingService.getDoctorFreeSlots(req.params.id);
    res.json(slots);
  } catch (error) {
    next(error);
  }
}

export async function bookAppointment(req, res, next) {
  try {
    const appointment = await bookingService.bookAppointment(
      req.body.slotId,
      req.user.id
    );
    res.status(201).json(appointment);
  } catch (error) {
    next(error);
  }
}

export async function getAppointments(req, res, next) {
  try {
    const appointments = await bookingService.getMyAppointments(
      req.user.id,
      req.user.role
    );
    res.json(appointments);
  } catch (error) {
    next(error);
  }
}

export async function cancelAppointment(req, res, next) {
  try {
    const appointment = await bookingService.cancelAppointment(
      req.params.id,
      req.user.id
    );
    res.json(appointment);
  } catch (error) {
    next(error);
  }
}

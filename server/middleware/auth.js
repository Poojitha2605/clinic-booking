import jwt from "jsonwebtoken";
import { AppError } from "./errorHandler.js";

export function requireRole(role) {
  return (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return next(new AppError(401, "Please log in"));
    }
    if (role && req.user.role !== role) {
      return next(new AppError(403, "Not allowed"));
    }
    next();
  };
}

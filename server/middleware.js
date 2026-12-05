import jwt from "jsonwebtoken";

export function requireRole(role) {
  return (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: "Please log in" });
    }
    if (role && req.user.role !== role) {
      return res.status(403).json({ message: "Not allowed" });
    }
    next();
  };
}
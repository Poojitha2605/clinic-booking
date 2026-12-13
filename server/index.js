import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { authRouter } from "./routes/auth.routes.js";
import { bookingRouter } from "./routes/booking.routes.js";
import { doctorRouter } from "./routes/doctor.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.set("trust proxy", 1);
app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ message: "Clinic booking server is running" });
});
app.get("/", (req, res) => {
  res.send("Welcome to the Clinic Booking API");
});

app.use("/api/auth", authRouter);
app.use("/api/doctors", doctorRouter);
app.use("/api", bookingRouter);

app.use(errorHandler);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

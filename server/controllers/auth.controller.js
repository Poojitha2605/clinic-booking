import { signupUser, loginUser } from "../services/auth.service.js";

export async function signup(req, res, next) {
  try {
    await signupUser(req.body);
    res.status(201).json({ message: "Account created" });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const data = await loginUser(req.body);
    res.json(data);
  } catch (error) {
    next(error);
  }
}

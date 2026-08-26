import { Router } from "express";
import rateLimit from "express-rate-limit";
import { signup, login, logout, refresh } from "../controllers/authController";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts — please try again later" },
});

router.post("/signup", authLimiter, signup);
router.post("/login", authLimiter, login);
router.post("/logout", logout);
router.post("/refresh", refresh);

// TODO: forgot-password / reset-password — same pattern, needs an email provider wired in

export default router;

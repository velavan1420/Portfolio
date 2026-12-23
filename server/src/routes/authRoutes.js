import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import { body } from "express-validator";
import AdminUser from "../models/AdminUser.js";
import { getCookieOptions, getJwtSecret, requireAuth } from "../middleware/auth.js";
import { issueCsrfCookie } from "../middleware/csrf.js";
import { handleValidation } from "../middleware/validate.js";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts. Please try again in 15 minutes." }
});

router.post(
  "/login",
  loginLimiter,
  [
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required."),
    body("password").isString().notEmpty().withMessage("Password is required.")
  ],
  handleValidation,
  async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await AdminUser.findOne({ email: email.toLowerCase() });

      if (!user || !user.active) {
        return res.status(401).json({ message: "Invalid email or password." });
      }

      const validPassword = await bcrypt.compare(password, user.passwordHash);
      if (!validPassword) {
        return res.status(401).json({ message: "Invalid email or password." });
      }

      user.lastLoginAt = new Date();
      await user.save();

      const token = jwt.sign(
        { sub: user._id.toString(), role: user.role },
        getJwtSecret(),
        { expiresIn: "12h" }
      );

      res.cookie("vel_session", token, getCookieOptions());
      issueCsrfCookie(res);

      return res.json({
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (err) {
  console.error("ADMIN LOGIN ERROR:", err);
  return res.status(500).json({ message: "Authentication failed." });
}
  }
);

router.post("/logout", (_req, res) => {
  res.clearCookie("vel_session", { path: "/" });
  res.clearCookie("vel_csrf", { path: "/" });
  return res.json({ message: "Logged out successfully." });
});

router.get("/me", requireAuth, (req, res) => {
  issueCsrfCookie(res);
  return res.json({
    user: {
      id: req.adminUser._id,
      name: req.adminUser.name,
      email: req.adminUser.email,
      role: req.adminUser.role
    }
  });
});

export default router;

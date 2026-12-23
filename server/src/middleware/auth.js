
import jwt from "jsonwebtoken";
import AdminUser from "../models/AdminUser.js";

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "JWT_SECRET must be configured with at least 32 characters."
    );
  }

  return secret;
}

export function getCookieOptions() {
  const isSecure =
    process.env.COOKIE_SECURE === "true" ||
    process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
    maxAge: 1000 * 60 * 60 * 12
  };
}

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.vel_session;

    if (!token) {
      return res.status(401).json({
        message: "Authentication required."
      });
    }

    const decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ["HS256"]
    });

    if (
      !decoded ||
      typeof decoded !== "object" ||
      !decoded.sub
    ) {
      return res.status(401).json({
        message: "Invalid authentication token."
      });
    }

    const user = await AdminUser.findById(decoded.sub)
      .select("-passwordHash");

    if (!user || !user.active) {
      return res.status(401).json({
        message: "Session is invalid or account is disabled."
      });
    }

    req.adminUser = user;

    return next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        message: "Invalid authentication token."
      });
    }

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Session expired. Please login again."
      });
    }

    console.error("Authentication middleware error:", error.message);

    return res.status(500).json({
      message: "Authentication verification failed."
    });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.adminUser) {
      return res.status(401).json({
        message: "Authentication required."
      });
    }

    if (!allowedRoles.includes(req.adminUser.role)) {
      return res.status(403).json({
        message: "Insufficient permissions for this action."
      });
    }

    return next();
  };
}

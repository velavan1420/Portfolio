import crypto from "node:crypto";

export function issueCsrfCookie(res) {
  const token = crypto.randomBytes(24).toString("hex");
  const isSecure = process.env.COOKIE_SECURE === "true" || process.env.NODE_ENV === "production";
  res.cookie("vel_csrf", token, {
    httpOnly: false,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
    maxAge: 1000 * 60 * 60 * 12
  });
  return token;
}

export function verifyCsrf(req, res, next) {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return next();
  }

  const cookieToken = req.cookies?.vel_csrf;
  const headerToken = req.get("X-CSRF-Token");

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return res.status(403).json({ message: "Invalid or missing CSRF token." });
  }

  return next();
}

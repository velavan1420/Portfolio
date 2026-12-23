import AuditLog from "../models/AuditLog.js";

export async function logAudit(req, { action, entityType, entityId = "", summary = "" }) {
  if (!req.adminUser) return;
  try {
    await AuditLog.create({
      actorId: req.adminUser._id,
      actorEmail: req.adminUser.email,
      action,
      entityType,
      entityId: String(entityId || ""),
      summary
    });
  } catch (_err) {
    // Do not fail primary mutation if audit write errors
  }
}

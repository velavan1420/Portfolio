import nodemailer from "nodemailer";

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });
}

/**
 * Sends an enquiry notification email to NOTIFICATION_EMAIL.
 * Never allows callers or visitors to override the recipient address.
 */
export async function sendEnquiryNotification(enquiry) {
  const recipient = process.env.NOTIFICATION_EMAIL;
  if (!recipient) {
    console.warn("NOTIFICATION_EMAIL not configured; skipping enquiry email.");
    return false;
  }

  const transporter = createTransporter();
  if (!transporter) {
    console.warn("SMTP credentials not configured; skipping enquiry email.");
    return false;
  }

  const submittedAt = new Date(enquiry.createdAt || Date.now()).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata"
  });

  const safeName = escapeHtml(enquiry.name);
  const safeEmail = escapeHtml(enquiry.email);
  const safePhone = escapeHtml(enquiry.phone || "Not provided");
  const safeService = escapeHtml(enquiry.service);
  const safeMessage = escapeHtml(enquiry.message).replace(/\n/g, "<br />");

  const text = [
    "New Website Enquiry – Velavan Websites",
    "",
    `Visitor Name: ${enquiry.name}`,
    `Visitor Email: ${enquiry.email}`,
    `Phone Number: ${enquiry.phone || "Not provided"}`,
    `Service Required: ${enquiry.service}`,
    `Submitted At: ${submittedAt}`,
    "",
    "Message / Project Requirements:",
    enquiry.message
  ].join("\n");

  const html = `
    <div style="font-family: Segoe UI, Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden;">
      <div style="background: #0b0b0d; color: #ffffff; padding: 20px 24px; border-bottom: 3px solid #f5a623;">
        <h2 style="margin: 0; font-size: 18px;">New Website Enquiry &ndash; Velavan Websites</h2>
      </div>
      <div style="padding: 24px; color: #171717; line-height: 1.6;">
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px;">
          <tr><td style="padding: 6px 0; font-weight: 600; width: 160px;">Visitor Name:</td><td>${safeName}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: 600;">Visitor Email:</td><td>${safeEmail}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: 600;">Phone Number:</td><td>${safePhone}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: 600;">Service Required:</td><td>${safeService}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: 600;">Submitted At:</td><td>${escapeHtml(submittedAt)}</td></tr>
        </table>
        <div style="background: #fafaf8; border: 1px solid #e7e2da; border-radius: 8px; padding: 14px;">
          <div style="font-weight: 600; margin-bottom: 6px;">Message / Project Requirements:</div>
          <div>${safeMessage}</div>
        </div>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"Velavan Websites" <${process.env.SMTP_USER}>`,
    to: recipient,
    replyTo: enquiry.email,
    subject: "New Website Enquiry – Velavan Websites",
    text,
    html
  });

  return true;
}

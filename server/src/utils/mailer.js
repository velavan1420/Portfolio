
import { Resend } from "resend";

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendEnquiryNotification(enquiry) {
  const recipient = process.env.NOTIFICATION_EMAIL;
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";

  if (!recipient || !apiKey) {
    console.warn("Resend configuration missing; skipping enquiry email.");
    return false;
  }

  const resend = new Resend(apiKey);

  const submittedAt = new Date(
    enquiry.createdAt || Date.now()
  ).toLocaleString("en-IN", {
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
    "New Website Enquiry - Velavan Websites",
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

  const { data, error } = await resend.emails.send({
    from: `Velavan Websites <${fromEmail}>`,
    to: [recipient],
    replyTo: enquiry.email,
    subject: "New Website Enquiry - Velavan Websites",
    text,
    html
  });

  if (error) {
    console.error("Resend email failed:", error);
    throw new Error(error.message || "Resend email delivery failed");
  }

  console.log("Enquiry notification accepted by Resend:", data?.id);
  return true;
}

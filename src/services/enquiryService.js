import { BRAND } from "../data/siteData";
import { apiRequest } from "./apiClient";

export function validateEnquiry({ name, email, message }) {
  const errors = {};

  if (!name || name.trim().length < 2) {
    errors.name = "Please enter your name (at least 2 characters).";
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!message || message.trim().length < 10) {
    errors.message = "Please share a few details about your project (at least 10 characters).";
  }

  return errors;
}

export function buildMailtoUrl({ name, email, service, message }) {
  const subject = encodeURIComponent(`Project Enquiry: ${service} — ${name.trim()}`);
  const body = encodeURIComponent(
    `Hello ${BRAND.name},\n\n` +
      `Name: ${name.trim()}\n` +
      `Email: ${email.trim()}\n` +
      `Service: ${service}\n\n` +
      `Project Details:\n${message.trim()}\n`
  );
  return `mailto:${BRAND.email}?subject=${subject}&body=${body}`;
}

export async function submitEnquiry(payload) {
  return apiRequest("/enquiries", {
    method: "POST",
    body: {
      name: payload.name.trim(),
      email: payload.email.trim(),
      service: payload.service,
      message: payload.message.trim(),
      website: payload.website || "" // Honeypot field for spam protection
    }
  });
}

import { useState } from "react";
import { BRAND, SERVICES } from "../data/siteData";
import { buildMailtoUrl, submitEnquiry, validateEnquiry } from "../services/enquiryService";

const INITIAL_FORM = {
  name: "",
  email: "",
  service: SERVICES[0].title,
  message: "",
  website: "" // Honeypot spam trap
};

export default function ContactSection() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [copyFeedback, setCopyFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  function handleChange(field) {
    return (event) => {
      const value = event.target.value;
      setFormData((prev) => ({ ...prev, [field]: value }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: "" }));
      }
    };
  }

  async function handleCopyEmail() {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(BRAND.email);
      } else {
        const tempInput = document.createElement("input");
        tempInput.value = BRAND.email;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
      }
      setCopyFeedback("Email address copied to clipboard.");
    } catch (_err) {
      setCopyFeedback(`Please copy manually: ${BRAND.email}`);
    }

    setTimeout(() => setCopyFeedback(""), 3500);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateEnquiry(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatusMessage(null);
      return;
    }

    setErrors({});
    setSubmitting(true);
    setStatusMessage(null);

    try {
      await submitEnquiry(formData);
      setStatusMessage({
        type: "success",
        text: `Thank you, ${formData.name.trim()}! Your enquiry has been submitted and saved.`
      });
      setFormData(INITIAL_FORM);
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err.message || "Could not submit your enquiry right now. Please email us directly.",
        mailtoUrl: buildMailtoUrl(formData)
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section section-alt" id="contact">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-eyebrow">Contact Us</span>
          <h2 className="section-title">Let&apos;s Build Something Great Together</h2>
          <p className="section-subtitle">
            Have a project in mind or want to discuss your website idea? Reach out directly via
            email or send your enquiry below.
          </p>
        </div>

        <div className="contact-grid">
          <div className="contact-info card reveal">
            <h3>Direct Contact</h3>
            <p>
              We welcome enquiries for new websites, redesigns, and digital solutions. Send us an
              email directly and we will respond promptly.
            </p>

            <div className="contact-email-box">
              <span className="contact-label">Business Email</span>
              <a href={`mailto:${BRAND.email}`} className="contact-email-link">
                {BRAND.email}
              </a>
              <div className="contact-email-actions">
                <a
                  href={`mailto:${BRAND.email}?subject=Website%20Enquiry%20-%20Velavan%20Websites`}
                  className="btn btn-primary btn-sm"
                >
                  Email Us Directly
                </a>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleCopyEmail}
                >
                  Copy Email
                </button>
              </div>
              <p className="copy-feedback" role="status" aria-live="polite">
                {copyFeedback}
              </p>
            </div>

            <div className="contact-social-box">
              <span className="contact-label">Connect With Us</span>
              <div className="contact-social-links">
                <a
                  href="https://www.linkedin.com/in/velavan-websites-043229458/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-social-link"
                  aria-label="Velavan Websites on LinkedIn"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect width="4" height="12" x="2" y="9" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                  <span>LinkedIn</span>
                </a>

                <a
                  href="https://www.instagram.com/velavan_1420/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-social-link"
                  aria-label="Velavan Websites on Instagram"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <span>Instagram</span>
                </a>
              </div>
            </div>

            <div className="contact-note">
              <strong>{BRAND.tagline}</strong>
              <p>{BRAND.headline}</p>
            </div>
          </div>

          <form className="contact-form card reveal" onSubmit={handleSubmit} noValidate>
            <h3>Project Enquiry</h3>

            {/* Honeypot field for spam bots */}
            <input
              type="text"
              name="website"
              value={formData.website}
              onChange={handleChange("website")}
              tabIndex={-1}
              autoComplete="off"
              style={{ position: "absolute", left: "-9999px", opacity: 0 }}
              aria-hidden="true"
            />

            <div className="form-group">
              <label htmlFor="nameInput">
                Full Name <span className="required" aria-hidden="true">*</span>
              </label>
              <input
                type="text"
                id="nameInput"
                name="name"
                placeholder="Your name"
                autoComplete="name"
                value={formData.name}
                onChange={handleChange("name")}
                className={errors.name ? "input-invalid" : ""}
                required
              />
              <span className="field-error" role="alert">
                {errors.name || ""}
              </span>
            </div>

            <div className="form-group">
              <label htmlFor="emailInput">
                Email Address <span className="required" aria-hidden="true">*</span>
              </label>
              <input
                type="email"
                id="emailInput"
                name="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange("email")}
                className={errors.email ? "input-invalid" : ""}
                required
              />
              <span className="field-error" role="alert">
                {errors.email || ""}
              </span>
            </div>

            <div className="form-group">
              <label htmlFor="serviceSelect">Service Interested In</label>
              <select
                id="serviceSelect"
                name="service"
                value={formData.service}
                onChange={handleChange("service")}
              >
                {SERVICES.map((service) => (
                  <option key={service.id} value={service.title}>
                    {service.title}
                  </option>
                ))}
                <option value="Other / General Enquiry">Other / General Enquiry</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="messageInput">
                Project Details <span className="required" aria-hidden="true">*</span>
              </label>
              <textarea
                id="messageInput"
                name="message"
                rows="4"
                placeholder="Tell us briefly about your idea, goals, or timeline..."
                value={formData.message}
                onChange={handleChange("message")}
                className={errors.message ? "input-invalid" : ""}
                required
              />
              <span className="field-error" role="alert">
                {errors.message || ""}
              </span>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              {submitting ? "Sending Enquiry..." : "Send Project Enquiry"}
            </button>

            {statusMessage && (
              <div
                className={`form-status ${
                  statusMessage.type === "success" ? "is-success" : "is-error"
                }`}
                role="status"
                aria-live="polite"
              >
                {statusMessage.text}{" "}
                {statusMessage.mailtoUrl && (
                  <a href={statusMessage.mailtoUrl} style={{ textDecoration: "underline" }}>
                    Open email draft instead
                  </a>
                )}
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}

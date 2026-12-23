import { useEffect, useState } from "react";
import { apiRequest } from "../../services/apiClient";
import { useToast } from "../../context/ToastContext";

export default function SettingsPage() {
  const [form, setForm] = useState({
    brandName: "Velavan Websites",
    tagline: "BUILD • DESIGN • GROW",
    headline: "Turning Your Ideas Into Powerful Websites.",
    contactEmail: "velavan1420@gmail.com",
    contactPhone: "",
    footerText: "Velavan Websites. All rights reserved.",
    seoTitle: "Velavan Websites | Web Development & Digital Solutions Agency",
    seoDescription:
      "Velavan Websites — Web Development & Digital Solutions Agency. BUILD • DESIGN • GROW.",
    socialLinks: {
      linkedin: "",
      instagram: "",
      github: ""
    }
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { addToast } = useToast();

  useEffect(() => {
    apiRequest("/settings", { method: "GET" })
      .then((res) => {
        if (res.settings) {
          setForm((prev) => ({
            ...prev,
            ...res.settings,
            socialLinks: { ...prev.socialLinks, ...(res.settings.socialLinks || {}) }
          }));
        }
      })
      .catch((err) => addToast(err.message || "Failed to load settings.", "error"))
      .finally(() => setLoading(false));
  }, [addToast]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/settings", { method: "PUT", body: form });
      addToast("Website settings saved.", "success");
    } catch (err) {
      addToast(err.message || "Failed to save settings.", "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="admin-state-box">Loading website settings...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Website Settings</h1>
          <p className="admin-muted">Manage brand identity, contact details, footer, and SEO.</p>
        </div>
      </div>

      <form className="admin-card admin-form" onSubmit={handleSubmit}>
        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Brand Name *</label>
            <input
              required
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Tagline *</label>
            <input
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Contact Email *</label>
            <input
              type="email"
              required
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Contact Phone</label>
            <input
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
            />
          </div>
        </div>

        <div className="admin-field">
          <label>Hero Headline *</label>
          <input
            required
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
          />
        </div>

        <div className="admin-field">
          <label>Footer Text</label>
          <input
            value={form.footerText}
            onChange={(e) => setForm({ ...form, footerText: e.target.value })}
          />
        </div>

        <div className="admin-form-grid">
          <div className="admin-field">
            <label>SEO Title</label>
            <input
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>LinkedIn URL</label>
            <input
              value={form.socialLinks.linkedin}
              onChange={(e) =>
                setForm({ ...form, socialLinks: { ...form.socialLinks, linkedin: e.target.value } })
              }
            />
          </div>
          <div className="admin-field">
            <label>Instagram URL</label>
            <input
              value={form.socialLinks.instagram}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: { ...form.socialLinks, instagram: e.target.value }
                })
              }
            />
          </div>
          <div className="admin-field">
            <label>GitHub URL</label>
            <input
              value={form.socialLinks.github}
              onChange={(e) =>
                setForm({ ...form, socialLinks: { ...form.socialLinks, github: e.target.value } })
              }
            />
          </div>
        </div>

        <div className="admin-field">
          <label>SEO Description</label>
          <textarea
            rows="2"
            value={form.seoDescription}
            onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
          />
        </div>

        <div className="admin-form-actions">
          <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}

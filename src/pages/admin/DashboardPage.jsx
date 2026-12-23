import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/apiClient";

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadSummary() {
      setLoading(true);
      setError("");
      try {
        const res = await apiRequest("/dashboard/summary", { method: "GET" });
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err.message || "Failed to load dashboard summary.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadSummary();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="admin-state-box">Loading dashboard metrics...</div>;
  }

  if (error) {
    return <div className="admin-alert admin-alert-error">{error}</div>;
  }

  const counts = data?.counts || {};
  const recentEnquiries = data?.recentEnquiries || [];
  const recentAudits = data?.recentAudits || [];

  const cards = [
    { label: "Own Products", value: counts.products ?? 0, to: "/admin/products" },
    { label: "Client Products", value: counts.clientProducts ?? 0, to: "/admin/client-products" },
    { label: "Services", value: counts.services ?? 0, to: "/admin/services" },
    { label: "Portfolio Projects", value: counts.portfolio ?? 0, to: "/admin/portfolio" },
    { label: "Registered Clients", value: counts.clients ?? 0, to: "/admin/clients" },
    { label: "Total Enquiries", value: counts.enquiries ?? 0, to: "/admin/enquiries" }
  ];

  const maxCount = Math.max(1, ...cards.map((c) => c.value));

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p className="admin-muted">
            Manage Velavan Websites products, client catalogs, services, portfolio, and enquiries.
          </p>
        </div>
        <div className="admin-quick-actions">
          <Link to="/admin/products" className="admin-btn admin-btn-primary">
            + Add Product
          </Link>
          <Link to="/admin/clients" className="admin-btn admin-btn-outline">
            + Add Client
          </Link>
          <Link to="/admin/enquiries" className="admin-btn admin-btn-outline">
            View Enquiries
          </Link>
        </div>
      </div>

      <div className="admin-stats-grid">
        {cards.map((card) => (
          <Link to={card.to} className="admin-stat-card" key={card.label}>
            <span className="admin-stat-label">{card.label}</span>
            <strong className="admin-stat-value">{card.value}</strong>
          </Link>
        ))}
      </div>

      <div className="admin-card">
        <h2>Catalog &amp; Content Distribution</h2>
        <div className="admin-bar-chart">
          {cards.map((card) => (
            <div className="admin-bar-row" key={card.label}>
              <span className="admin-bar-label">{card.label}</span>
              <div className="admin-bar-track">
                <div
                  className="admin-bar-fill"
                  style={{ width: `${Math.max(4, Math.round((card.value / maxCount) * 100))}%` }}
                />
              </div>
              <span className="admin-bar-num">{card.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-two-col">
        <section className="admin-card">
          <div className="admin-card-head">
            <h2>Recent Enquiries</h2>
            <Link to="/admin/enquiries">View all</Link>
          </div>
          {recentEnquiries.length === 0 ? (
            <p className="admin-muted">No enquiries recorded yet.</p>
          ) : (
            <ul className="admin-list">
              {recentEnquiries.map((item) => (
                <li key={item._id} className="admin-list-item">
                  <div>
                    <strong>{item.name}</strong>
                    <span className="admin-muted"> — {item.service}</span>
                  </div>
                  <span className={`admin-badge admin-badge-${item.status}`}>{item.status}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="admin-card">
          <div className="admin-card-head">
            <h2>Recently Updated Content</h2>
          </div>
          {recentAudits.length === 0 ? (
            <p className="admin-muted">No administrative activity logged yet.</p>
          ) : (
            <ul className="admin-list">
              {recentAudits.map((log) => (
                <li key={log._id} className="admin-list-item">
                  <div>
                    <strong>{log.action}</strong>
                    <span className="admin-muted"> ({log.entityType})</span>
                  </div>
                  <span className="admin-muted">
                    {new Date(log.createdAt).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

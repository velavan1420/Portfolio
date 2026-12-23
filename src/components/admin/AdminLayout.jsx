import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { VelNavMark } from "../Icons";
import ThemeToggle from "../ThemeToggle";

const ADMIN_NAV_ITEMS = [
  { to: "/admin/dashboard", label: "Dashboard" },
  { to: "/admin/products", label: "Own Products" },
  { to: "/admin/client-products", label: "Client Products" },
  { to: "/admin/clients", label: "Clients" },
  { to: "/admin/services", label: "Services" },
  { to: "/admin/portfolio", label: "Portfolio" },
  { to: "/admin/enquiries", label: "Enquiries" },
  { to: "/admin/media", label: "Media Library" },
  { to: "/admin/settings", label: "Website Settings" }
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    addToast("Signed out securely.", "info");
    navigate("/admin/login", { replace: true });
  }

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${sidebarOpen ? " is-open" : ""}`}>
        <div className="admin-sidebar-header">
          <Link to="/" className="admin-brand">
            <VelNavMark />
            <div>
              <span className="admin-brand-name">Velavan Websites</span>
              <span className="admin-brand-sub">Admin Console</span>
            </div>
          </Link>
          <button
            type="button"
            className="admin-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            &times;
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin Navigation">
          {ADMIN_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `admin-nav-link${isActive ? " active" : ""}`}
              onClick={() => setSidebarOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <Link to="/" className="admin-view-site-link">
            &larr; View Public Website
          </Link>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
          >
            &#9776;
          </button>

          <div className="admin-topbar-right">
            <ThemeToggle />
            <div className="admin-user-pill">
              <span className="admin-user-name">{user?.name || user?.email}</span>
              <span className="admin-role-badge">{user?.role || "admin"}</span>
            </div>
            <button type="button" className="admin-btn admin-btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

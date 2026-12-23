import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { BRAND, NAV_LINKS } from "../data/siteData";
import { VelNavMark } from "./Icons";
import ThemeToggle from "./ThemeToggle";

export default function Navbar({ activeSection }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isPortfolioRoute = location.pathname === "/portfolio";

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  return (
    <header className="site-header" id="top">
      <div className="container header-inner">
        <Link to="/" className="brand-logo" aria-label={`${BRAND.name} Home`}>
          <VelNavMark />
          <div className="brand-text">
            <span className="brand-name">{BRAND.name}</span>
            <span className="brand-tagline">{BRAND.tagline}</span>
          </div>
        </Link>

        <div className="header-mobile-controls">
          <ThemeToggle className="theme-toggle-mobile" />
          <button
            className="nav-toggle"
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            aria-controls="primaryNav"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="nav-toggle-bar" />
            <span className="nav-toggle-bar" />
            <span className="nav-toggle-bar" />
          </button>
        </div>

        <nav
          className={`primary-nav${menuOpen ? " is-open" : ""}`}
          id="primaryNav"
          aria-label="Primary Navigation"
        >
          <ul className="nav-list">
            {NAV_LINKS.map((item) => {
              const isActive =
                !item.isCta &&
                ((isPortfolioRoute && item.id === "work") ||
                  (!isPortfolioRoute && activeSection === item.id));

              const className = [
                "nav-link",
                item.isCta ? "nav-cta" : "",
                isActive ? "active" : ""
              ]
                .filter(Boolean)
                .join(" ");

              const isRouteLink = item.to === "/portfolio" || (item.to === "/" && isPortfolioRoute);

              return (
                <li key={`${item.id}-${item.label}`}>
                  {isRouteLink ? (
                    <Link
                      to={item.to}
                      className={className}
                      onClick={() => setMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      href={isPortfolioRoute ? item.to : `#${item.id}`}
                      className={className}
                      onClick={() => setMenuOpen(false)}
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              );
            })}
            <li className="nav-theme-item">
              <ThemeToggle />
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

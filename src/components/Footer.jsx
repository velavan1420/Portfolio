import { Link, useLocation } from "react-router-dom";
import { BRAND, NAV_LINKS } from "../data/siteData";

export default function Footer() {
  const year = new Date().getFullYear();
  const location = useLocation();
  const isPortfolioRoute = location.pathname === "/portfolio";

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="footer-name">{BRAND.name}</span>
          <span className="footer-tagline">{BRAND.tagline}</span>
        </div>

        <nav className="footer-nav" aria-label="Footer Navigation">
          {NAV_LINKS.filter((item) => !item.isCta).map((item) => {
            if (item.to === "/portfolio") {
              return (
                <Link key={`${item.id}-${item.label}`} to="/portfolio">
                  {item.label}
                </Link>
              );
            }
            return (
              <a
                key={`${item.id}-${item.label}`}
                href={isPortfolioRoute ? item.to : `#${item.id}`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="footer-contact">
          <a href={`mailto:${BRAND.email}`} className="footer-email">
            {BRAND.email}
          </a>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>
          &copy; {year} {BRAND.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

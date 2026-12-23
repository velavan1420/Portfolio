import { BRAND, NAV_LINKS } from "../data/siteData";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="footer-name">{BRAND.name}</span>
          <span className="footer-tagline">{BRAND.tagline}</span>
        </div>

        <nav className="footer-nav" aria-label="Footer Navigation">
          {NAV_LINKS.map((item) => (
            <a key={item.id} href={`#${item.id}`}>
              {item.id === "contact" ? "Contact" : item.label}
            </a>
          ))}
        </nav>

        <div className="footer-contact">
          <a href={`mailto:${BRAND.email}`} className="footer-email">
            {BRAND.email}
          </a>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>&copy; {year} {BRAND.name}. All rights reserved.</p>
      </div>
    </footer>
  );
}

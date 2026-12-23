import { useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import OurWorkSection from "../components/OurWorkSection";

export default function PortfolioPublicPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="site-shell is-visible">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <Navbar activeSection="work" />

      <main id="main-content">
        <OurWorkSection headingTag="h1" />
      </main>

      <Footer />
    </div>
  );
}

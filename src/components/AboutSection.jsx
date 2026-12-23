import { ABOUT_PILLARS, BRAND } from "../data/siteData";
import { SectionIcon } from "./Icons";

export default function AboutSection() {
  return (
    <section className="section section-alt" id="about">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-eyebrow">About Us</span>
          <h2 className="section-title">Crafting Digital Experiences With Purpose</h2>
          <p className="section-subtitle">
            We combine thoughtful design with clean engineering to build websites that represent
            your brand with clarity and confidence.
          </p>
        </div>

        <div className="about-grid">
          <div className="about-story card reveal">
            <h3>Who We Are</h3>
            <p>
              <strong>{BRAND.name}</strong> is a web development and digital solutions agency
              dedicated to helping businesses, entrepreneurs, and organizations turn their ideas
              into dependable digital products.
            </p>
            <p>
              From clean business websites to full-featured online stores and custom web
              applications, our focus remains on creativity, quality craftsmanship, and building an
              online presence that supports real business growth.
            </p>
          </div>

          <div className="about-pillars">
            {ABOUT_PILLARS.map((pillar) => (
              <div className="pillar-card card reveal" key={pillar.id}>
                <div className="pillar-icon" aria-hidden="true">
                  <SectionIcon name={pillar.icon} />
                </div>
                <div>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

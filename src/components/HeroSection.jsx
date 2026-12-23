import { Link } from "react-router-dom";
import { BRAND } from "../data/siteData";
import { VelNavMark } from "./Icons";

export default function HeroSection({ onReplayIntro, canReplay }) {
  return (
    <section className="hero section" id="home">
      <div className="hero-atmosphere" aria-hidden="true" />

      <div className="container">
        {/* Full-Width Top Brand Banner */}
        <div className="hero-brand-lockup hero-brand-fullwidth" aria-label={BRAND.name}>
          <span className="hero-brand-word hero-brand-left">Velavan</span>

          <div className="hero-brand-vel" aria-hidden="true">
            <div className="hero-brand-glow" />
            <VelNavMark className="hero-vel-svg" width={88} height={98} />
          </div>

          <span className="hero-brand-word hero-brand-right">Websites</span>
        </div>

        <div className="hero-grid">
          <div className="hero-left">
            <div className="hero-badge">
              <span className="badge-dot" aria-hidden="true" />
              <span>{BRAND.tagline}</span>
            </div>

            <h1 className="hero-title hero-title-stacked">
              <span>Your Vision.</span>
              <span className="text-gradient-fire">Our Creation.</span>
              <span>Your Growth.</span>
            </h1>

            <p className="hero-description">{BRAND.headline}</p>

            <div className="hero-actions">
              <Link to="/portfolio" className="btn btn-primary">
                Explore Our Work
              </Link>
              <a href="#contact" className="btn btn-secondary">
                Start Your Project
              </a>
            </div>

            {canReplay && (
              <button type="button" className="intro-control-btn" onClick={onReplayIntro}>
                Replay Intro
              </button>
            )}
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-tech-card">
              <div className="hero-tech-topbar">
                <div className="hero-tech-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="hero-tech-domain">velavanwebsites.com</span>
              </div>

              <div className="hero-tech-body">
                <div className="hero-tech-pill-row">
                  <span className="hero-tech-chip is-active">React &amp; Vite</span>
                  <span className="hero-tech-chip">Full-Stack API</span>
                  <span className="hero-tech-chip">3D &amp; Motion</span>
                </div>

                <div className="hero-tech-code">
                  <div className="code-line">
                    <span className="code-key">const</span>{" "}
                    <span className="code-var">experience</span> ={" "}
                    <span className="code-str">&quot;Crafted to Convert&quot;</span>;
                  </div>
                  <div className="code-line">
                    <span className="code-key">export</span>{" "}
                    <span className="code-var">architecture</span>({"{"}{" "}
                    <span className="code-prop">speed</span>,{" "}
                    <span className="code-prop">design</span>,{" "}
                    <span className="code-prop">scale</span> {"}"});
                  </div>
                </div>

                <div className="hero-tech-metrics">
                  <div className="tech-metric-box">
                    <strong>Modern UI</strong>
                    <span>Responsive &amp; Accessible</span>
                  </div>
                  <div className="tech-metric-box">
                    <strong>Clean Code</strong>
                    <span>Fast &amp; Scalable</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

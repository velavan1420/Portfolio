import { SERVICES } from "../data/siteData";
import { SectionIcon } from "./Icons";

export default function ServicesSection() {
  return (
    <section className="section" id="services">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-eyebrow">Services</span>
          <h2 className="section-title">Tailored Web &amp; Digital Solutions</h2>
          <p className="section-subtitle">
            End-to-end website design and development services built to match your industry and
            business goals.
          </p>
        </div>

        <div className="services-grid">
          {SERVICES.map((service) => (
            <article className="service-card card reveal" key={service.id}>
              <div className="service-icon" aria-hidden="true">
                <SectionIcon name={service.icon} />
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

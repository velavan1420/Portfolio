import { WHY_CHOOSE_US } from "../data/siteData";

export default function WhyUsSection() {
  return (
    <section className="section" id="why-us">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-eyebrow">Why Choose Us</span>
          <h2 className="section-title">Built With Precision, Clarity, and Care</h2>
          <p className="section-subtitle">
            Every website we create is designed to look sharp, perform reliably, and deliver a
            smooth experience for your visitors.
          </p>
        </div>

        <div className="why-grid">
          {WHY_CHOOSE_US.map((item) => (
            <div className="why-card card reveal" key={item.number}>
              <span className="why-number" aria-hidden="true">
                {item.number}
              </span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

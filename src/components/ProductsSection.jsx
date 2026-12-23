function isVideo(item) {
  if (item?.resourceType === "video") return true;
  return /\.(mp4|webm|mov)(\?.*)?$/i.test(item?.url || "");
}

export default function ProductsSection({ products = [] }) {
  if (!products || products.length === 0) return null;

  return (
    <section className="section" id="products">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Products</span>
          <h2 className="section-title">Featured Products</h2>
          <p className="section-subtitle">
            Explore our published products crafted with quality and reliability.
          </p>
        </div>

        <div className="projects-grid">
          {products.map((product) => {
            const thumb = product.images?.[0];
            return (
              <article className="project-card card" key={product._id}>
                {thumb && (
                  <div className="project-preview">
                    {isVideo(thumb) ? (
                      <video
                        src={thumb.url}
                        className="portfolio-card-img"
                        controls
                        muted
                        playsInline
                      />
                    ) : (
                      <img
                        src={thumb.url}
                        alt={product.name}
                        className="portfolio-card-img"
                        loading="lazy"
                      />
                    )}
                  </div>
                )}
                <div className="project-content">
                  <span className="project-badge">{product.category}</span>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

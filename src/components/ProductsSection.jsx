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
            const thumb = product.images?.[0]?.url;
            return (
              <article className="project-card card" key={product._id}>
                {thumb && (
                  <div className="project-preview">
                    <img
                      src={thumb}
                      alt={product.name}
                      style={{ width: "100%", height: "160px", objectFit: "cover", borderRadius: "8px" }}
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="project-content">
                  <span className="project-badge">{product.category}</span>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <div style={{ marginTop: "auto", paddingTop: "10px", fontWeight: 700, color: "#f0d472" }}>
                    {product.discountPrice != null ? (
                      <>
                        ₹{product.discountPrice}{" "}
                        <s style={{ color: "#94a3b8", fontWeight: 400 }}>₹{product.price}</s>
                      </>
                    ) : (
                      `₹${product.price}`
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

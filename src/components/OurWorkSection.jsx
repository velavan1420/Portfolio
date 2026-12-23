import { useCallback, useEffect, useRef, useState } from "react";
import ProjectModal from "./ProjectModal";
import { apiRequest } from "../services/apiClient";

function isVideoMedia(item) {
  if (item?.resourceType === "video") return true;
  return /\.(mp4|webm|mov)(\?.*)?$/i.test(item?.url || "");
}

export default function OurWorkSection({ headingTag = "h2" }) {
  const [activeTab, setActiveTab] = useState("own");
  const [ownProducts, setOwnProducts] = useState([]);
  const [clientProducts, setClientProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const lastTriggerRef = useRef(null);

  const Heading = headingTag;

  const loadWorkData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const homeRes = await apiRequest("/public/home", { method: "GET" });
      const ownList = Array.isArray(homeRes?.products)
        ? homeRes.products.filter((item) => !item.clientId)
        : [];
      setOwnProducts(ownList);

      // Load client products when accessible in current session without mixing with OWN
      try {
        const clientRes = await apiRequest("/client-products", { method: "GET" });
        const clientList = Array.isArray(clientRes?.items)
          ? clientRes.items.filter((item) => Boolean(item.clientId))
          : [];
        setClientProducts(clientList);
      } catch (_authErr) {
        setClientProducts([]);
      }
    } catch (err) {
      setError(err.message || "Unable to load products right now.");
      setOwnProducts([]);
      setClientProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkData();
  }, [loadWorkData]);

  const handleSelectItem = useCallback((item, triggerEl) => {
    lastTriggerRef.current = triggerEl;
    setSelectedItem({
      title: item.name,
      label: item.clientId?.businessName
        ? `${item.clientId.businessName} • ${item.category}`
        : item.category,
      description: item.description,
      technologies: [],
      screenshots: item.images || []
    });
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedItem(null);
    if (lastTriggerRef.current) {
      lastTriggerRef.current.focus();
      lastTriggerRef.current = null;
    }
  }, []);

  const currentItems = activeTab === "own" ? ownProducts : clientProducts;

  return (
    <section className="section section-alt" id="work">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Our Work</span>
          <Heading className="section-title">Products &amp; Solutions</Heading>
          <p className="section-subtitle">
            Explore our own products and client solutions crafted for modern businesses.
          </p>

          <div className="ourwork-tabs" role="tablist" aria-label="Our Work Categories">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "own"}
              className={`ourwork-tab${activeTab === "own" ? " is-active" : ""}`}
              onClick={() => setActiveTab("own")}
            >
              OWN
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "clients"}
              className={`ourwork-tab${activeTab === "clients" ? " is-active" : ""}`}
              onClick={() => setActiveTab("clients")}
            >
              CLIENTS
            </button>
          </div>
        </div>

        <div className="ourwork-tab-panel" key={activeTab} role="tabpanel">
          {loading ? (
            <div className="portfolio-state-card" role="status" aria-live="polite">
              <div className="admin-spinner" aria-hidden="true" />
              <p>Loading {activeTab === "own" ? "own" : "client"} products...</p>
            </div>
          ) : error ? (
            <div className="portfolio-state-card portfolio-state-error" role="alert">
              <p>{error}</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={loadWorkData}>
                Try Again
              </button>
            </div>
          ) : currentItems.length === 0 ? (
            <div className="portfolio-state-card">
              <p>
                {activeTab === "own"
                  ? "No own products available yet."
                  : "No client products available yet."}
              </p>
            </div>
          ) : (
            <div className="projects-grid">
              {currentItems.map((item) => {
                const media = item.images?.[0];
                const badgeText =
                  activeTab === "clients" && item.clientId?.businessName
                    ? `${item.clientId.businessName} • ${item.category}`
                    : item.category;

                return (
                  <article className="project-card card" key={item._id}>
                    <div className="project-preview">
                      {media ? (
                        <div className="portfolio-img-wrap">
                          {isVideoMedia(media) ? (
                            <video
                              src={media.url}
                              className="portfolio-card-img"
                              controls
                              muted
                              playsInline
                            />
                          ) : (
                            <img
                              src={media.url}
                              alt={item.name}
                              className="portfolio-card-img"
                              loading="lazy"
                            />
                          )}
                        </div>
                      ) : (
                        <div className="portfolio-card-placeholder" aria-hidden="true">
                          <svg
                            width="32"
                            height="32"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <polyline points="21 15 16 10 5 21" />
                          </svg>
                          <span>No preview media</span>
                        </div>
                      )}
                    </div>

                    <div className="project-content">
                      <span className="project-badge">{badgeText}</span>
                      <h3>{item.name}</h3>
                      <p>{item.description}</p>

                      <div className="portfolio-card-actions">
                        <button
                          type="button"
                          className="project-link"
                          onClick={(e) => handleSelectItem(item, e.currentTarget)}
                        >
                          View Details &rarr;
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ProjectModal project={selectedItem} onClose={handleCloseModal} />
    </section>
  );
}

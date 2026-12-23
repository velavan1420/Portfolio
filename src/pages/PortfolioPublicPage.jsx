import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProjectModal from "../components/ProjectModal";
import { apiRequest } from "../services/apiClient";

export default function PortfolioPublicPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const lastTriggerRef = useRef(null);

  const loadPortfolio = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/public/portfolio", { method: "GET" });
      setProjects(Array.isArray(res?.items) ? res.items : []);
    } catch (err) {
      setError(err.message || "Unable to load portfolio projects right now.");
      setProjects([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    loadPortfolio();
  }, [loadPortfolio]);

  const handleSelectProject = useCallback((project, triggerEl) => {
    lastTriggerRef.current = triggerEl;
    setSelectedProject(project);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
    if (lastTriggerRef.current) {
      lastTriggerRef.current.focus();
      lastTriggerRef.current = null;
    }
  }, []);

  return (
    <div className="site-shell is-visible">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <Navbar activeSection="work" />

      <main id="main-content">
        <section className="section">
          <div className="container">
            <div className="section-header">
              <span className="section-eyebrow">Our Work</span>
              <h1 className="section-title">Portfolio</h1>
              <p className="section-subtitle">
                Explore projects published through the Velavan Websites Admin Management System.
              </p>
            </div>

            {loading ? (
              <div className="portfolio-state-card" role="status" aria-live="polite">
                <div className="admin-spinner" aria-hidden="true" />
                <p>Loading projects...</p>
              </div>
            ) : error ? (
              <div className="portfolio-state-card portfolio-state-error" role="alert">
                <p>{error}</p>
                <button type="button" className="btn btn-primary btn-sm" onClick={loadPortfolio}>
                  Try Again
                </button>
              </div>
            ) : projects.length === 0 ? (
              <div className="portfolio-state-card">
                <p>No projects available yet.</p>
                <Link to="/" className="btn btn-secondary btn-sm">
                  Back to Home
                </Link>
              </div>
            ) : (
              <div className="projects-grid">
                {projects.map((project) => {
                  const thumb = project.screenshots?.[0]?.url;
                  const tags = Array.isArray(project.technologies) ? project.technologies : [];

                  return (
                    <article className="project-card card" key={project._id}>
                      <div className="project-preview">
                        {thumb ? (
                          <div className="portfolio-img-wrap">
                            <img
                              src={thumb}
                              alt={project.title}
                              className="portfolio-card-img"
                              loading="lazy"
                            />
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
                            <span>No preview image</span>
                          </div>
                        )}
                      </div>

                      <div className="project-content">
                        <span className="project-badge">
                          {project.label || project.category}
                        </span>
                        <h3>{project.title}</h3>
                        <p>{project.description}</p>

                        {tags.length > 0 && (
                          <ul className="project-tags" aria-label="Technologies">
                            {tags.map((tag) => (
                              <li key={tag}>{tag}</li>
                            ))}
                          </ul>
                        )}

                        <div className="portfolio-card-actions">
                          <button
                            type="button"
                            className="project-link"
                            onClick={(e) => handleSelectProject(project, e.currentTarget)}
                          >
                            View Details &rarr;
                          </button>

                          <div className="portfolio-ext-links">
                            {project.projectUrl && (
                              <a
                                href={project.projectUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="portfolio-ext-link"
                              >
                                Live
                              </a>
                            )}
                            {project.githubUrl && (
                              <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="portfolio-ext-link"
                              >
                                GitHub
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />

      <ProjectModal project={selectedProject} onClose={handleCloseModal} />
    </div>
  );
}

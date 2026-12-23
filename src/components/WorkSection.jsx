import { DEMO_PROJECTS } from "../data/siteData";

function ProjectPreviewBody({ variant }) {
  if (variant === "preview-bistro") {
    return (
      <>
        <div className="preview-title-bar" />
        <div className="preview-sub-bar" />
        <div className="preview-cards-row">
          <span />
          <span />
        </div>
      </>
    );
  }

  if (variant === "preview-commerce") {
    return (
      <>
        <div className="preview-title-bar" />
        <div className="preview-grid-3">
          <span />
          <span />
          <span />
        </div>
      </>
    );
  }

  return (
    <>
      <div className="preview-title-bar" />
      <div className="preview-list-rows">
        <span />
        <span />
        <span />
      </div>
    </>
  );
}

export default function WorkSection({ onSelectProject }) {
  return (
    <section className="section section-alt" id="work">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-eyebrow">Our Work</span>
          <h2 className="section-title">Featured Concept Projects</h2>
          <p className="section-subtitle">
            Explore our showcase of concept websites crafted to demonstrate layout quality,
            industry versatility, and modern user experience.
          </p>
        </div>

        <div className="projects-grid">
          {DEMO_PROJECTS.map((project) => (
            <article className="project-card card reveal" key={project.id}>
              <div className={`project-preview ${project.previewVariant}`} aria-hidden="true">
                <div className="preview-frame">
                  <div className="preview-top">
                    <span className="preview-brand">{project.previewBrand}</span>
                    <span className="preview-menu">{project.previewMenu}</span>
                  </div>
                  <div className="preview-body">
                    <ProjectPreviewBody variant={project.previewVariant} />
                  </div>
                </div>
              </div>

              <div className="project-content">
                <span className="project-badge">{project.badge}</span>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <ul className="project-tags" aria-label="Technologies">
                  {project.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="project-link"
                  onClick={(e) => onSelectProject(project, e.currentTarget)}
                >
                  View Concept Details &rarr;
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

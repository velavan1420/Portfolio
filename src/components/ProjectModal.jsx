import { useEffect, useRef } from "react";

export default function ProjectModal({ project, onClose }) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!project) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const badgeText = project.label || project.category || "Project";
  const technologies = Array.isArray(project.technologies) ? project.technologies : [];
  const screenshot = project.screenshots?.[0]?.url;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <button
          type="button"
          className="modal-close"
          ref={closeBtnRef}
          aria-label="Close project details"
          onClick={onClose}
        >
          &times;
        </button>

        {screenshot && (
          <img
            src={screenshot}
            alt={project.title}
            style={{
              width: "100%",
              height: "200px",
              objectFit: "cover",
              borderRadius: "10px",
              marginBottom: "16px"
            }}
            loading="lazy"
          />
        )}

        <span className="project-badge">{badgeText}</span>
        <h3 className="modal-title" id="modalTitle">
          {project.title}
        </h3>
        <p className="modal-summary">{project.description}</p>

        {technologies.length > 0 && (
          <>
            <h4 className="modal-subtitle">Technologies Used</h4>
            <ul className="modal-features">
              {technologies.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          </>
        )}

        <div className="modal-actions">
          {project.projectUrl && (
            <a
              href={project.projectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              Visit Live Website
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              View GitHub
            </a>
          )}
          <a href="/#contact" className="btn btn-secondary" onClick={onClose}>
            Request Similar Website
          </a>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

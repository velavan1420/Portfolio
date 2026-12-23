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
          aria-label="Close concept details"
          onClick={onClose}
        >
          &times;
        </button>
        <span className="project-badge">{project.type}</span>
        <h3 className="modal-title" id="modalTitle">
          {project.title}
        </h3>
        <p className="modal-summary">{project.summary}</p>
        <h4 className="modal-subtitle">Concept Highlights</h4>
        <ul className="modal-features">
          {project.highlights.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
        <div className="modal-actions">
          <a href="#contact" className="btn btn-primary" onClick={onClose}>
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

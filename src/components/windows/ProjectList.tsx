import { useState } from "react";
import { projects } from "../../data/projects";
import { skillCategories } from "../../data/skills";
import Badge from "../ui/Badge";
import githubIcon from "../../assets/inventory/github.webp";
import { playSound } from "../../utils/sound";

const skillIcon = new Map(
  skillCategories.flatMap((g) =>
    g.skills.map((s) => [s.name, s.icon] as const),
  ),
);

// Projects tab: one row per project. This remounts on every switch to the tab,
// so the first project is always the one open when you arrive.
export default function ProjectList() {
  const [openId, setOpenId] = useState<string | null>(projects[0].id);

  return (
    <div
      id="inventory-panel-projects"
      className="inventory-panel project-panel"
    >
      <ul className="project-rows">
        {projects.map((project) => {
          const open = openId === project.id;
          const bodyId = `project-${project.id}-details`;
          return (
            <li
              key={project.id}
              className={`project-row pixel-box${open ? " project-row--open" : ""}`}
            >
              <button
                type="button"
                className="project-row__head"
                aria-expanded={open}
                aria-controls={bodyId}
                onClick={() => {
                  playSound("openMenu");
                  setOpenId(open ? null : project.id);
                }}
              >
                <span className="project-row__icon">
                  <img src={project.icon} alt="" aria-hidden="true" />
                </span>
                <span className="project-row__titles">
                  <span className="project-row__name">{project.name}</span>
                  {project.subtitle && (
                    <span className="project-row__subtitle">
                      {project.subtitle}
                    </span>
                  )}
                </span>
                {project.badge && (
                  <span className="project-row__star" title={project.badge}>
                    ★
                  </span>
                )}
                <span className="project-row__arrow" aria-hidden="true">
                  {open ? "▲" : "▼"}
                </span>
              </button>

              {open && (
                <div id={bodyId} className="project-row__body">
                  {project.badge && (
                    <Badge tone="gold" size="sm">
                      ★ {project.badge}
                    </Badge>
                  )}
                  <p className="project-row__description">
                    {project.description}
                  </p>
                  <div className="project-row__footer">
                    <div className="project-row__items">
                      <span className="project-row__label">Items used</span>
                      <ul className="project-row__chips">
                        {project.technologies.map((tech) => {
                          const icon = skillIcon.get(tech);
                          return (
                            <li key={tech} className="chip pixel-box">
                              {icon && (
                                <img
                                  className="chip__icon"
                                  src={icon}
                                  alt=""
                                  aria-hidden="true"
                                />
                              )}
                              {tech}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                    {project.liveUrl && (
                      <a
                        className="action-button"
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Project →
                      </a>
                    )}
                    {project.githubUrl && (
                      <a
                        className="icon-button project-row__github"
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${project.name} on GitHub`}
                      >
                        <img
                          className="icon-button__icon"
                          src={githubIcon}
                          alt=""
                          aria-hidden="true"
                        />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

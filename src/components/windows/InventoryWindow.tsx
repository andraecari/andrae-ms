import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { FocusEvent, MouseEvent, PointerEvent as ReactPointerEvent } from "react";
import { projects } from "../../data/projects";
import { skillCategories } from "../../data/skills";
import type { Skill } from "../../data/skills";
import { useIsMobile } from "../../hooks/useIsMobile";
import GameWindow from "./GameWindow";
import type { WindowDesktopProps } from "./GameWindow";
import ProjectList from "./ProjectList";
import Badge from "../ui/Badge";
import inventoryIcon from "../../assets/hud/inventory.webp";
import skillsCategoryIcon from "../../assets/inventory/inventory-skills.webp";
import projectsCategoryIcon from "../../assets/inventory/inventory-projects.webp";
import { playSound } from "../../utils/sound";

interface InventoryWindowProps {
  onClose: () => void;
  desktop?: WindowDesktopProps;
}

type InventoryCategory = "skills" | "projects";

const CATEGORIES: { id: InventoryCategory; label: string; icon: string }[] = [
  { id: "skills", label: "Skills", icon: skillsCategoryIcon },
  { id: "projects", label: "Projects", icon: projectsCategoryIcon },
];

// Item type and grade shown in the tooltip, per skill group.
const GROUP_META: Record<string, { type: string; grade: string }> = {
  "Programming Languages": { type: "Language", grade: "rare" },
  Technologies: { type: "Technology", grade: "epic" },
  Tools: { type: "Tool", grade: "unique" },
};

const skillCount = skillCategories.reduce((sum, g) => sum + g.skills.length, 0);

function usedIn(skill: Skill) {
  return projects
    .filter((p) => p.technologies.includes(skill.name))
    .map((p) => p.name);
}

interface Tooltip {
  skill: Skill;
  group: string;
  x: number;
  y: number;
  above: boolean;
}

export default function InventoryWindow({ onClose, desktop }: InventoryWindowProps) {
  const [activeCategory, setActiveCategory] =
    useState<InventoryCategory>("skills");
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);
  const windowRef = useRef<HTMLDivElement | null>(null);

  // Each group fills whole rows of the bag, so its empty slots sit right
  // before the next divider. Columns match the grid in CSS.
  const columns = useIsMobile() ? 5 : 8;
  const groupSlots = (count: number) => Math.ceil(count / columns) * columns;
  const totalSlots = skillCategories.reduce(
    (sum, g) => sum + groupSlots(g.skills.length),
    0,
  );

  // The tooltip lives outside the scrolling bag so its edge never cuts it off.
  // It opens below the item, or above it when there's no room underneath.
  const showTooltip = (
    event: MouseEvent<HTMLElement> | FocusEvent<HTMLElement> | ReactPointerEvent<HTMLElement>,
    skill: Skill,
    group: string,
  ) => {
    const root = windowRef.current;
    if (!root) return;
    const item = event.currentTarget.getBoundingClientRect();
    const box = root.getBoundingClientRect();
    const above = item.bottom + 100 > box.bottom;
    setTooltip({
      skill,
      group,
      x: item.left + item.width / 2 - box.left,
      y: above ? item.top - box.top - 4 : item.bottom - box.top + 2,
      above,
    });
  };
  const hideTooltip = () => setTooltip(null);

  // With a mouse, items light up and show their tooltip on hover. On touch, a
  // tap selects an item (highlight and tooltip) and a second tap, a scroll or
  // a tap anywhere else lets it go, so scrolling never lights anything up.
  const [selected, setSelected] = useState<string | null>(null);
  const lastPointer = useRef("mouse");
  const clearSelection = () => {
    setSelected(null);
    hideTooltip();
  };
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      lastPointer.current = e.pointerType;
      if (e.pointerType === "mouse") return;
      // Empty slots count as "elsewhere", so tapping one lets go too.
      if (e.target instanceof Element && e.target.closest(".skill-item:not(.skill-item--empty)")) return;
      setSelected(null);
      setTooltip(null);
    };
    window.addEventListener("pointerdown", onDown, true);
    return () => window.removeEventListener("pointerdown", onDown, true);
  }, []);

  // Near the window's sides, slide the tooltip in just far enough to stay
  // inside, using its real width so short ones sit as close as long ones.
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    const root = windowRef.current;
    const tip = tooltipRef.current;
    if (!root || !tip || !tooltip) return;
    const half = tip.offsetWidth / 2 + 1;
    const x = Math.min(Math.max(tooltip.x, half), root.clientWidth - half);
    tip.style.left = `${x}px`;
  }, [tooltip]);

  const tooltipMeta = tooltip ? GROUP_META[tooltip.group] : null;
  const tooltipUsedIn = tooltip ? usedIn(tooltip.skill) : [];

  return (
    <GameWindow
      title="Inventory"
      icon={inventoryIcon}
      onClose={onClose}
      titleId="inventory-window-title"
      size="large"
      desktop={desktop}
    >
      <div className="inventory-window" ref={windowRef}>
        <div className="inventory-categories">
          {CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              aria-pressed={activeCategory === category.id}
              aria-controls={`inventory-panel-${category.id}`}
              className={`inventory-category-button${
                activeCategory === category.id
                  ? " inventory-category-button--active"
                  : ""
              }`}
              onClick={() => {
                playSound("openMenu");
                setActiveCategory(category.id);
                clearSelection();
              }}
            >
              <img
                className="inventory-category-button__icon"
                src={category.icon}
                alt=""
                aria-hidden="true"
              />
              {category.label}
            </button>
          ))}
        </div>

        {activeCategory === "skills" && (
          <>
            <div
              id="inventory-panel-skills"
              className="inventory-panel inventory-bag"
              onScroll={clearSelection}
            >
              <ul className="inventory-bag__grid">
                {skillCategories.map((group) => (
                  <Fragment key={group.category}>
                    <li className="inventory-bag__divider">
                      <h4 className="inventory-bag__divider-label">
                        {group.category}
                      </h4>
                      <span className="inventory-bag__divider-rule" aria-hidden="true" />
                      <span className="inventory-bag__divider-count">
                        {group.skills.length}
                      </span>
                    </li>
                    {group.skills.map((skill) => (
                      <li
                        key={skill.name}
                        className={`skill-item${
                          selected === skill.name ? " skill-item--selected" : ""
                        }`}
                        tabIndex={0}
                        onPointerEnter={(e) => {
                          if (e.pointerType === "mouse") showTooltip(e, skill, group.category);
                        }}
                        onPointerLeave={(e) => {
                          if (e.pointerType === "mouse") hideTooltip();
                        }}
                        onFocus={(e) => {
                          // Keyboard focus only; taps are handled on click.
                          if (e.currentTarget.matches(":focus-visible")) {
                            showTooltip(e, skill, group.category);
                          }
                        }}
                        onBlur={() => {
                          if (lastPointer.current === "mouse") hideTooltip();
                        }}
                        onClick={(e) => {
                          if (lastPointer.current === "mouse") return;
                          if (selected === skill.name) {
                            clearSelection();
                          } else {
                            setSelected(skill.name);
                            showTooltip(e, skill, group.category);
                          }
                        }}
                      >
                        <span className="skill-item__slot">
                          <img
                            className="skill-item__icon"
                            src={skill.icon}
                            alt=""
                            aria-hidden="true"
                          />
                        </span>
                        <span className="skill-item__name">{skill.name}</span>
                      </li>
                    ))}
                    {Array.from({
                      length: groupSlots(group.skills.length) - group.skills.length,
                    }).map((_, i) => (
                      <li
                        key={`empty-${i}`}
                        className="skill-item skill-item--empty"
                        aria-hidden="true"
                      >
                        <span className="skill-item__slot" />
                      </li>
                    ))}
                  </Fragment>
                ))}
              </ul>
            </div>

            <div className="inventory-footer">
              <Badge tone="navy" icon={inventoryIcon}>
                {skillCount} / {totalSlots}
              </Badge>
            </div>
          </>
        )}

        {tooltip && tooltipMeta && (
          <div
            className={`item-tooltip${tooltip.above ? " item-tooltip--above" : ""}`}
            ref={tooltipRef}
            style={{ left: tooltip.x, top: tooltip.y }}
            role="tooltip"
          >
            <span className="item-tooltip__name">{tooltip.skill.name}</span>
            <span
              className={`item-tooltip__grade item-tooltip__grade--${tooltipMeta.grade}`}
            >
              {tooltipMeta.grade} {tooltipMeta.type}
            </span>
            <span className="item-tooltip__rule" />
            <span className="item-tooltip__line">
              {tooltipUsedIn.length > 0
                ? `Used in: ${tooltipUsedIn.join(", ")}`
                : "In my toolkit"}
            </span>
          </div>
        )}

        {activeCategory === "projects" && <ProjectList />}
      </div>
    </GameWindow>
  );
}

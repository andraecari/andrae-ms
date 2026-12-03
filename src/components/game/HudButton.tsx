import type { WindowType } from "../../types/portfolio";

interface HudButtonProps {
  label: string;
  icon: string;
  windowId: Exclude<WindowType, null>;
  isActive: boolean;
  onToggle: (windowId: Exclude<WindowType, null>) => void;
  badge?: number;
}

export default function HudButton({
  label,
  icon,
  windowId,
  isActive,
  onToggle,
  badge = 0,
}: HudButtonProps) {
  return (
    <button
      type="button"
      className={`hud-button hud-button--${windowId}${isActive ? " hud-button--active" : ""}`}
      aria-pressed={isActive}
      aria-label={badge > 0 ? `${label}, ${badge} new` : label}
      onClick={() => onToggle(windowId)}
    >
      <span className="hud-icon-wrapper">
        <img
          className={`hud-icon hud-icon--${windowId}`}
          src={icon}
          alt=""
        />
      </span>
      <span className="hud-label">{label}</span>
      {badge > 0 && (
        <span className="hud-badge" aria-hidden="true">
          <span className="hud-badge__count">{badge}</span>
        </span>
      )}
    </button>
  );
}

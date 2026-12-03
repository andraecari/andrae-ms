import type { ReactNode } from "react";

interface BadgeProps {
  tone: "green" | "gold" | "navy";
  size?: "sm" | "md";
  icon?: string;
  children: ReactNode;
}

// The one badge shape used across the site: a shaded pixel pill.
export default function Badge({ tone, size = "md", icon, children }: BadgeProps) {
  return (
    <span className={`badge badge--${tone}${size === "sm" ? " badge--sm" : ""}`}>
      {icon && <img className="badge__icon" src={icon} alt="" aria-hidden="true" />}
      {children}
    </span>
  );
}

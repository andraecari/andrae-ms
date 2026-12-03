import { useEffect } from "react";
import { createPortal } from "react-dom";
import AdvancementTree from "./AdvancementTree";
import GameWindow from "./GameWindow";
import capIcon from "../../assets/advancements/cap.svg";
import { playSound } from "../../utils/sound";

interface SchoolWindowProps {
  onClose: () => void;
}

// The School tree, opened big over a dimmed screen from the Character window's
// expand button. Closes from its ✕, a click on the dim, or Escape.
export default function SchoolWindow({ onClose }: SchoolWindowProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      playSound("closeMenu");
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div
      className="school-popup"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains("game-window-overlay")) {
          playSound("closeMenu");
          onClose();
        }
      }}
    >
      <GameWindow title="School" icon={capIcon} onClose={onClose} titleId="school-window-title" size="map">
        <div className="school-popup__board">
          <AdvancementTree startScale={1} />
        </div>
      </GameWindow>
    </div>,
    document.body,
  );
}

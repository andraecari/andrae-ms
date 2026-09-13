import { useEffect, useRef, useState } from "react";
import frame1 from "../../assets/pets/nuri-idle/frame-1.png";
import frame2 from "../../assets/pets/nuri-idle/frame-2.png";
import frame3 from "../../assets/pets/nuri-idle/frame-3.png";
import frame4 from "../../assets/pets/nuri-idle/frame-4.png";

const DESKTOP_QUERY = "(min-width: 769px) and (hover: hover) and (pointer: fine)";

const FRAMES = [frame1, frame2, frame3, frame4];
const FRAME_DURATION_MS = 100;

function isTypingTarget(target: EventTarget | null) {
  const element = target as HTMLElement | null;
  if (!element) return false;
  const tag = element.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    element.isContentEditable
  );
}

export default function PetSprite() {
  const [frameIndex, setFrameIndex] = useState(0);

  const [controlsEnabled, setControlsEnabled] = useState(
    () => window.matchMedia(DESKTOP_QUERY).matches,
  );
  const [showBubble, setShowBubble] = useState(false);
  const bubbleVisibleRef = useRef(false);
  const hasMovedRef = useRef(false);
  const appearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia(DESKTOP_QUERY);
    const handleChange = () => setControlsEnabled(mediaQuery.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setFrameIndex((current) => (current + 1) % FRAMES.length);
    }, FRAME_DURATION_MS);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!controlsEnabled) return;

    if (!hasMovedRef.current) {
      appearTimerRef.current = setTimeout(() => {
        if (!hasMovedRef.current) {
          bubbleVisibleRef.current = true;
          setShowBubble(true);
          hideTimerRef.current = setTimeout(() => {
            bubbleVisibleRef.current = false;
            setShowBubble(false);
          }, 10000);
        }
      }, 0);
    }

    return () => {
      if (appearTimerRef.current) clearTimeout(appearTimerRef.current);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [controlsEnabled]);

  useEffect(() => {
    if (!controlsEnabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      const key = event.key.toLowerCase();

      const isControlKey =
        key === "a" ||
        key === "arrowleft" ||
        key === "d" ||
        key === "arrowright" ||
        key === "s" ||
        key === "arrowdown" ||
        key === "w" ||
        key === "arrowup" ||
        event.code === "Space";

      if (isControlKey && !hasMovedRef.current) {
        hasMovedRef.current = true;
        if (appearTimerRef.current) {
          clearTimeout(appearTimerRef.current);
          appearTimerRef.current = null;
        }

        if (bubbleVisibleRef.current) {
          if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
          hideTimerRef.current = setTimeout(() => {
            bubbleVisibleRef.current = false;
            setShowBubble(false);
          }, 3000);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [controlsEnabled]);

  return (
    <div className="pet-sprite">
      {controlsEnabled && showBubble && (
        <div className="pet-sprite__speech-bubble" aria-hidden="true">
          <div className="pet-sprite__speech-bubble-title">
            <span className="pet-sprite__speech-bubble-name">Nuri:</span>
            <span> Move Andrae!</span>
          </div>
          <div className="pet-sprite__speech-bubble-subtitle">
            Use WASD or ← ↑ ↓ →
          </div>
        </div>
      )}
      <img
        className="pet-sprite__frame"
        src={FRAMES[frameIndex]}
        alt=""
        aria-hidden="true"
      />
    </div>
  );
}

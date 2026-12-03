import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import "../../styles/advancements.css";
import capIcon from "../../assets/advancements/cap.svg";
import medalIcon from "../../assets/advancements/medal.svg";
import letterIcon from "../../assets/advancements/letter.svg";
import trophyIcon from "../../assets/advancements/trophy.svg";
import cscuIcon from "../../assets/advancements/cscu.svg";
import starIcon from "../../assets/advancements/star.svg";
import presidentIcon from "../../assets/advancements/star-president.svg";
import diplomaIcon from "../../assets/advancements/diploma.svg";

// School as a Minecraft-style advancement tree: tiles joined by lines on a
// board you can drag and zoom. Hover a tile for details, click to pin them.

interface Node {
  id: string;
  col: number;
  row: number;
  icon: string;
  label: string;
  title: string;
  meta: string;
  text?: string;
  root?: boolean;
  // A standout tile with a twinkle, like Minecraft's challenges: purple for
  // President, brown for the degree.
  fancy?: "purple" | "brown";
  parent?: string;
}

const ROLES = [
  { label: "Deputy VP Student Life", title: "Deputy VP, Student Life", meta: "CSCU · 1st year" },
  { label: "Marketing Director", title: "Marketing Director", meta: "CSCU · 2nd & 3rd year" },
  { label: "President", title: "President", meta: "CSCU · 4th year", icon: presidentIcon, fancy: "purple" as const },
  { label: "Co-Marketing Director", title: "Co-Marketing Director", meta: "CSCU · 5th year" },
];

// Awards USSTM gave the CSCU, won as a team I was part of. Oldest first.
const UNION_AWARDS = [
  { label: "Best Events", title: "Excellent Events Award", meta: "USSTM · 2023", text: "Awarded to the CSCU." },
  {
    label: "Most Collaborative",
    title: "Collaborative Award",
    meta: "USSTM · 2023",
    text: "Awarded to the CSCU for working with other societies and course unions across the faculty.",
  },
  { label: "Most Active Group", title: "Most Active Group Award", meta: "USSTM · 2023", text: "Awarded to the CSCU." },
  { label: "Innovative Marketing", title: "Innovative Marketing Award", meta: "USSTM · 2024", text: "Awarded to the CSCU." },
];

const SCHOOL_AWARDS = [
  {
    label: "Alumni Award",
    title: "Alumni Award",
    meta: "Faculty of Science · Jan 2023",
    text: "Top overall performance in Computer Organization I and II (CPS213, CPS310).",
  },
  {
    label: "Byrne Memorial",
    title: "Dr. Philip H. Byrne Memorial Award",
    meta: "Faculty of Science · Jan 2023",
    text: "Highest proficiency in physics theory and lab for a Computer Science student.",
  },
  {
    label: "Abdel Kerim",
    title: "Noureldin Abdel Kerim Award",
    meta: "Faculty of Science · Jan 2023",
    text: "Scholarship for a select 2nd-year Computer Science student.",
  },
];

const NODES: Node[] = [
  {
    id: "tmu",
    col: 0,
    row: 2,
    icon: capIcon,
    label: "TMU",
    title: "Toronto Metropolitan University",
    meta: "BSc (Honours) · Computer Science",
    text: "Class of 2026",
    root: true,
  },
  {
    id: "cscu",
    col: 1,
    row: 0,
    icon: cscuIcon,
    label: "CSCU",
    title: "Computer Science Course Union",
    meta: "Extracurricular",
    text: "Five years on the team, from Deputy VP to President.",
    parent: "tmu",
  },
  ...ROLES.map((r, i) => ({
    id: `role${i + 1}`,
    col: i + 2,
    row: 0,
    icon: starIcon,
    ...r,
    parent: i === 0 ? "cscu" : `role${i}`,
  })),
  ...UNION_AWARDS.map((a, i) => ({
    id: `union${i + 1}`,
    col: i + 2,
    row: 1,
    icon: trophyIcon,
    ...a,
    parent: i === 0 ? "cscu" : `union${i}`,
  })),
  {
    id: "degree",
    col: 1,
    row: 2,
    icon: diplomaIcon,
    fancy: "brown",
    label: "BSc (Hons) CS",
    title: "Graduated",
    meta: "2026",
    text: "Bachelor of Science (Honours), Computer Science.",
    parent: "tmu",
  },
  {
    id: "distinction",
    col: 2,
    row: 2,
    icon: medalIcon,
    label: "Distinction",
    title: "With Distinction",
    meta: "2026",
    text: "Graduated with Distinction.",
    parent: "degree",
  },
  {
    id: "scholarship",
    col: 1,
    row: 3,
    icon: letterIcon,
    label: "Entrance Scholarship",
    title: "Entrance Scholarship",
    meta: "Ryerson University · Sep 2021",
    text: "$16,000 over 4 years, for an entrance average above 95%.",
    parent: "tmu",
  },
  ...SCHOOL_AWARDS.map((a, i) => ({
    id: `school${i + 1}`,
    col: i + 1,
    row: 4,
    icon: trophyIcon,
    ...a,
    parent: i === 0 ? "tmu" : `school${i}`,
  })),
];

const COL = 96;
const ROW = 84;
const PAD = 24;
const TILE = 44;
const MIN_ZOOM = 0.55;
const MAX_ZOOM = 1.6;
// How far past an edge the board follows a drag (fraction of the overshoot).
const RUBBER = 0.35;
// Extra room past the board's edges, in screen pixels.
const EDGE = 24;

const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
const cx = (n: Node) => PAD + n.col * COL + COL / 2;
const cy = (n: Node) => PAD + n.row * ROW + TILE / 2;
const WIDTH = PAD * 2 + (Math.max(...NODES.map((n) => n.col)) + 1) * COL;
const HEIGHT = PAD * 2 + Math.max(...NODES.map((n) => n.row)) * ROW + TILE + 26;

const PATHS = NODES.filter((n) => n.parent).map((n) => {
  const p = byId[n.parent!];
  const midX = cx(p) + COL / 2;
  return `M${cx(p) + TILE / 2} ${cy(p)} H${midX} V${cy(n)} H${cx(n) - TILE / 2}`;
});

const transformOf = (v: { x: number; y: number; s: number }) =>
  `translate3d(${v.x}px, ${v.y}px, 0) scale(${v.s})`;

interface View {
  x: number;
  y: number;
  s: number;
}

interface AdvancementTreeProps {
  // Zoom the board opens at.
  startScale?: number;
  // Shows an expand button that opens the tree bigger.
  onExpand?: () => void;
}

export default function AdvancementTree({ startScale = 0.85, onExpand }: AdvancementTreeProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState<View>({ x: 0, y: 0, s: 1 });
  const [dragging, setDragging] = useState(false);
  // While a finger or mouse is dragging, the board moves straight on the page
  // (no React render per move), once per frame. React takes over on release.
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const liveView = useRef<View | null>(null);
  const frame = useRef(0);
  const paintLive = () => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const v = liveView.current;
      if (v && canvasRef.current) canvasRef.current.style.transform = transformOf(v);
    });
  };
  const [hovered, setHovered] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);

  // Allowed offsets for a zoom level. A board smaller than the view is centred.
  const bounds = useCallback(
    (s: number) => {
      const cw = WIDTH * s;
      const ch = HEIGHT * s;
      // EDGE keeps a fixed gap past the outermost tiles at any zoom.
      const minX = Math.min(0, size.w - cw - EDGE);
      const maxX = cw < size.w ? (size.w - cw) / 2 : EDGE;
      const minY = Math.min(0, size.h - ch - EDGE);
      const maxY = ch < size.h ? (size.h - ch) / 2 : EDGE;
      return {
        minX: cw < size.w ? maxX : minX,
        maxX,
        minY: ch < size.h ? maxY : minY,
        maxY,
      };
    },
    [size],
  );

  const clamp = useCallback(
    (v: View): View => {
      const b = bounds(v.s);
      return {
        s: v.s,
        x: Math.min(Math.max(v.x, b.minX), b.maxX),
        y: Math.min(Math.max(v.y, b.minY), b.maxY),
      };
    },
    [bounds],
  );

  // Past an edge, the board moves only a fraction as far, like pulling a spring.
  const rubber = useCallback(
    (v: View): View => {
      const b = bounds(v.s);
      const soft = (val: number, lo: number, hi: number) =>
        val < lo ? lo - (lo - val) * RUBBER : val > hi ? hi + (val - hi) * RUBBER : val;
      return { s: v.s, x: soft(v.x, b.minX, b.maxX), y: soft(v.y, b.minY, b.maxY) };
    },
    [bounds],
  );

  // After a drag, put React's position back on the board so it springs from
  // wherever the drag left it.
  useLayoutEffect(() => {
    if (!dragging && canvasRef.current) canvasRef.current.style.transform = transformOf(view);
  }, [dragging, view]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // Measure the viewport and start with the root in view.
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const started = useRef(false);
  useEffect(() => {
    if (!size.w || started.current) return;
    started.current = true;
    const s = startScale;
    const root = byId.tmu;
    // TMU sits just above the middle of the board.
    setView(clamp({ s, x: 0, y: size.h / 2 - cy(root) * s - 10 }));
  }, [size, clamp, startScale]);

  // Zoom around a point in viewport coordinates.
  const zoomAt = useCallback(
    (factor: number, px: number, py: number) => {
      setView((v) => {
        const s = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, v.s * factor));
        const k = s / v.s;
        return clamp({ s, x: px - (px - v.x) * k, y: py - (py - v.y) * k });
      });
    },
    [clamp],
  );

  // Trackpad pinch (ctrl + wheel) zooms; a plain wheel or two-finger swipe pans.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      if (e.ctrlKey) {
        zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
      } else {
        setView((v) => clamp({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt, clamp]);

  // Drag to pan with one pointer, pinch with two.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{
    start: View;
    x: number;
    y: number;
    dist: number;
    moved: boolean;
  } | null>(null);

  const beginGesture = () => {
    const pts = [...pointers.current.values()];
    const mid = pts.reduce((a, p) => ({ x: a.x + p.x / pts.length, y: a.y + p.y / pts.length }), { x: 0, y: 0 });
    const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
    gesture.current = { start: liveView.current ?? view, x: mid.x, y: mid.y, dist, moved: gesture.current?.moved ?? false };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    lastPointer.current = e.pointerType;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as HTMLElement).closest(".adv-zoom")) return;
    suppressClick.current = false;
    const r = e.currentTarget.getBoundingClientRect();
    pointers.current.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
    beginGesture();
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return;
    // A mouse that comes back with no button held was released elsewhere.
    if (e.pointerType === "mouse" && e.buttons === 0) {
      finishPointer(e.pointerId, false);
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    pointers.current.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
    const g = gesture.current;
    const pts = [...pointers.current.values()];
    const mid = pts.reduce((a, p) => ({ x: a.x + p.x / pts.length, y: a.y + p.y / pts.length }), { x: 0, y: 0 });
    const dx = mid.x - g.x;
    const dy = mid.y - g.y;
    if (!g.moved && Math.hypot(dx, dy) < 4 && pts.length < 2) return;
    if (!g.moved) {
      g.moved = true;
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    let s = g.start.s;
    let x = g.start.x;
    let y = g.start.y;
    if (pts.length > 1 && g.dist) {
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      s = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, g.start.s * (dist / g.dist)));
      const k = s / g.start.s;
      x = g.x - (g.x - x) * k;
      y = g.y - (g.y - y) * k;
    }
    liveView.current = rubber({ s, x: x + dx, y: y + dy });
    paintLive();
  };

  // Ends a pointer's part in the gesture. `inside` is false when the button
  // was let go outside the board, where no click follows to be swallowed.
  const finishPointer = (pointerId: number, inside: boolean) => {
    if (!pointers.current.has(pointerId)) return;
    pointers.current.delete(pointerId);
    const moved = gesture.current?.moved;
    if (pointers.current.size > 0) {
      beginGesture();
      return;
    }
    gesture.current = null;
    if (moved) {
      // Let the click that follows a drag pass without toggling anything.
      suppressClick.current = inside;
      const last = liveView.current;
      liveView.current = null;
      setDragging(false);
      setView((v) => clamp(last ?? v));
    }
  };
  const endPointer = (e: ReactPointerEvent<HTMLDivElement>) => finishPointer(e.pointerId, true);

  // A release outside the board (or outside the page) still ends the drag, so
  // coming back over the board never picks it up again.
  const finishRef = useRef(finishPointer);
  useLayoutEffect(() => {
    finishRef.current = finishPointer;
  });
  useEffect(() => {
    const onUp = (e: PointerEvent) => {
      const board = viewportRef.current;
      if (board && e.target instanceof Node && board.contains(e.target)) return;
      finishRef.current(e.pointerId, false);
    };
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  const suppressClick = useRef(false);
  const lastPointer = useRef("mouse");

  // A press anywhere outside the board closes a pinned tooltip.
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const board = viewportRef.current;
      if (board && e.target instanceof Node && board.contains(e.target)) return;
      setPinned(null);
      setHovered(null);
    };
    window.addEventListener("pointerdown", onDown, true);
    return () => window.removeEventListener("pointerdown", onDown, true);
  }, []);
  const onClickCapture = (e: React.MouseEvent) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      e.stopPropagation();
      e.preventDefault();
    }
  };

  const tipId = pinned ?? hovered;
  const tip = tipId ? byId[tipId] : null;

  // The tooltip stays inside the board, above the zoom buttons. It opens below
  // the tile, flips above when there's more room there, and is pushed in from
  // any edge it would cross. It hides when its tile is dragged out of view.
  const tipRef = useRef<HTMLDivElement | null>(null);
  let anchor: { x: number; top: number; bottom: number; half: number; mid: number } | null = null;
  if (tip) {
    const x = view.x + cx(tip) * view.s;
    const top = view.y + (PAD + tip.row * ROW) * view.s;
    const bottom = top + (TILE + 24) * view.s;
    const tileMid = top + (TILE / 2) * view.s;
    if (x >= 0 && x <= size.w && tileMid >= 0 && tileMid <= size.h) {
      anchor = { x, top, bottom, half: (TILE / 2) * view.s, mid: tileMid };
    }
  }

  useLayoutEffect(() => {
    const el = tipRef.current;
    if (!el || !anchor) return;
    const m = 6;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const fitX = (v: number) => Math.min(Math.max(v, m), size.w - w - m);
    const fitY = (v: number) => Math.min(Math.max(v, m), size.h - h - m);
    const roomBelow = size.h - anchor.bottom - 4 - m;
    const roomAbove = anchor.top - 4 - m;
    const roomRight = size.w - (anchor.x + anchor.half) - 8 - m;
    const roomLeft = anchor.x - anchor.half - 8 - m;
    let left: number;
    let top: number;
    if (roomBelow >= h) {
      left = fitX(anchor.x - w / 2);
      top = anchor.bottom + 4;
    } else if (roomAbove >= h) {
      left = fitX(anchor.x - w / 2);
      top = anchor.top - h - 4;
    } else if (roomRight >= w || roomRight >= roomLeft) {
      // No room above or below: sit beside the tile instead of over it.
      left = fitX(anchor.x + anchor.half + 8);
      top = fitY(anchor.mid - h / 2);
    } else {
      left = fitX(anchor.x - anchor.half - 8 - w);
      top = fitY(anchor.mid - h / 2);
    }
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  });

  // Pan just enough to bring a tile (and its label) fully into view.
  const revealNode = (n: Node) => {
    setView((v) => {
      const m = 12;
      const left = (PAD + n.col * COL) * v.s;
      const right = left + COL * v.s;
      const top = (PAD + n.row * ROW) * v.s;
      const bottom = top + (TILE + 44) * v.s; // room for a two-line label
      let x = v.x;
      let y = v.y;
      if (x + left < m) x = m - left;
      else if (x + right > size.w - m) x = size.w - m - right;
      if (y + top < m) y = m - top;
      else if (y + bottom > size.h - m) y = size.h - m - bottom;
      return clamp({ s: v.s, x, y });
    });
  };

  const zoomButton = (factor: number) => zoomAt(factor, size.w / 2, size.h / 2);

  return (
    <div
      ref={viewportRef}
      className={`adv-board${dragging ? " adv-board--dragging" : ""}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
      onClickCapture={onClickCapture}
      // The board moves by transform only. Undo the browser's own scrolling
      // (focus or scrollIntoView), which would throw off tile positions.
      onScroll={(e) => {
        e.currentTarget.scrollTop = 0;
        e.currentTarget.scrollLeft = 0;
      }}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest(".adv-node")) setPinned(null);
      }}
    >
      <div
        ref={canvasRef}
        className="adv-board__canvas"
        style={{
          width: WIDTH,
          height: HEIGHT,
          transform: transformOf(view),
        }}
      >
        <svg className="adv-board__lines" width={WIDTH} height={HEIGHT} aria-hidden="true">
          {PATHS.map((d, i) => (
            <path key={`o${i}`} d={d} className="adv-line adv-line--outline" />
          ))}
          {PATHS.map((d, i) => (
            <path key={`l${i}`} d={d} className="adv-line" />
          ))}
        </svg>

        {NODES.map((n) => (
          <button
            key={n.id}
            type="button"
            className={`adv-node${n.root ? " adv-node--root" : ""}${n.fancy ? ` adv-node--fancy adv-node--${n.fancy}` : ""}${
              pinned === n.id ? " adv-node--pinned" : ""
            }`}
            style={{ left: PAD + n.col * COL, top: PAD + n.row * ROW, width: COL }}
            aria-pressed={pinned === n.id}
            aria-label={`${n.title}. ${n.meta}`}
            // Hover is for a real mouse only. On touch, a tap pins or unpins.
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setHovered(n.id);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") setHovered((h) => (h === n.id ? null : h));
            }}
            onFocus={(e) => {
              // Keyboard focus only; a tap also focuses, but that's handled by the pin.
              if (!e.currentTarget.matches(":focus-visible")) return;
              setHovered(n.id);
              revealNode(n);
            }}
            onBlur={() => setHovered((h) => (h === n.id ? null : h))}
            onClick={() => {
              setPinned((p) => (p === n.id ? null : n.id));
              if (lastPointer.current !== "mouse") setHovered(null);
            }}
          >
            <span className="adv-node__tile">
              <img src={n.icon} alt="" className="adv-node__icon" draggable={false} />
              {n.fancy && (
                <>
                  <span className="adv-node__sparkle" aria-hidden="true" />
                  <span className="adv-node__sparkle adv-node__sparkle--late" aria-hidden="true" />
                </>
              )}
            </span>
            <span className="adv-node__label">{n.label}</span>
          </button>
        ))}
      </div>

      {tip && anchor && !dragging && (
          <div ref={tipRef} className="item-tooltip adv-tooltip" role="tooltip">
            <span className="item-tooltip__name">{tip.title}</span>
            <span className="item-tooltip__grade item-tooltip__grade--unique">{tip.meta}</span>
            {tip.text && (
              <>
                <span className="item-tooltip__rule" />
                <span className="item-tooltip__line">{tip.text}</span>
              </>
            )}
          </div>
      )}

      <div className="adv-zoom">
        {onExpand && (
          <button
            type="button"
            className="adv-zoom__button adv-zoom__button--expand"
            aria-label="Expand school tree"
            onClick={onExpand}
          >
            <span className="adv-zoom__expand-icon" aria-hidden="true" />
          </button>
        )}
        <button type="button" className="adv-zoom__button" aria-label="Zoom in" onClick={() => zoomButton(1.25)}>
          +
        </button>
        <button type="button" className="adv-zoom__button" aria-label="Zoom out" onClick={() => zoomButton(0.8)}>
          −
        </button>
      </div>
    </div>
  );
}

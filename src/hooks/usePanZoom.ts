import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, UIEvent } from "react";

// A board you can drag, pinch and zoom, shared by the School tree and the
// World Map. The board is a canvas of fixed size moved with one transform;
// it follows a drag a little past its edges and springs back on release.

interface View {
  x: number;
  y: number;
  s: number;
}

export interface Size {
  w: number;
  h: number;
}

interface PanZoomOptions {
  // The canvas size, in its own unscaled pixels.
  width: number;
  height: number;
  // Zoom limits, fixed or worked out from the viewport size.
  minZoom: Zoom;
  maxZoom: Zoom;
  // Extra room past the canvas edges, in screen pixels.
  edge?: number;
  // How far past an edge the canvas follows a drag (fraction of the overshoot).
  rubber?: number;
  // Presses inside these elements never start a drag or zoom (buttons, panels).
  ignore?: string;
  // Called whenever a drag, pinch or wheel gesture moves the board.
  onMove?: () => void;
}

// A wheel or trackpad gesture is over after this long with no wheel events.
const WHEEL_IDLE_MS = 160;

export const transformOf = (v: View) => `translate3d(${v.x}px, ${v.y}px, 0) scale(${v.s})`;

// Puts a view on the canvas. --pz-scale lets children undo the zoom (a map
// marker that stays the same size on screen).
const paintCanvas = (el: HTMLElement, v: View) => {
  el.style.transform = transformOf(v);
  el.style.setProperty("--pz-scale", String(v.s));
};

type Zoom = number | ((size: Size) => number);
const resolve = (z: Zoom, size: Size) => (typeof z === "function" ? z(size) : z);

const limitsFor = (size: Size, o: { minZoom: Zoom; maxZoom: Zoom }) => {
  const lo = resolve(o.minZoom, size);
  return { lo, hi: Math.max(lo, resolve(o.maxZoom, size)) };
};

// Allowed offsets for a zoom level. A canvas smaller than the view is centred.
const boundsFor = (s: number, size: Size, o: { width: number; height: number; edge: number }) => {
  const cw = o.width * s;
  const ch = o.height * s;
  const minX = Math.min(0, size.w - cw - o.edge);
  const maxX = cw < size.w ? (size.w - cw) / 2 : o.edge;
  const minY = Math.min(0, size.h - ch - o.edge);
  const maxY = ch < size.h ? (size.h - ch) / 2 : o.edge;
  return {
    minX: cw < size.w ? maxX : minX,
    maxX,
    minY: ch < size.h ? maxY : minY,
    maxY,
  };
};

const clampView = (
  v: View,
  size: Size,
  o: { width: number; height: number; minZoom: Zoom; maxZoom: Zoom; edge: number },
): View => {
  const { lo, hi } = limitsFor(size, o);
  const s = Math.min(hi, Math.max(lo, v.s));
  const b = boundsFor(s, size, o);
  return {
    s,
    x: Math.min(Math.max(v.x, b.minX), b.maxX),
    y: Math.min(Math.max(v.y, b.minY), b.maxY),
  };
};

export function usePanZoom({
  width,
  height,
  minZoom,
  maxZoom,
  edge = 0,
  rubber = 0.35,
  ignore,
  onMove,
}: PanZoomOptions) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<Size>({ w: 0, h: 0 });
  const [view, setView] = useState<View>({ x: 0, y: 0, s: 1 });
  const [dragging, setDragging] = useState(false);
  // A trackpad pinch or scroll is under way. Like a drag, the board follows it
  // directly, with no spring animation between steps.
  const [wheeling, setWheeling] = useState(false);
  const onMoveRef = useRef(onMove);
  useLayoutEffect(() => {
    onMoveRef.current = onMove;
  });

  // While a finger or mouse is dragging, the canvas moves straight on the page
  // (no React render per move), once per frame. React takes over on release.
  const liveView = useRef<View | null>(null);
  const frame = useRef(0);
  const paintLive = () => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      if (liveView.current && canvasRef.current) paintCanvas(canvasRef.current, liveView.current);
    });
  };

  const opts = { width, height, minZoom, maxZoom, edge };
  const zoomLimits = useCallback(() => limitsFor(size, { minZoom, maxZoom }), [size, minZoom, maxZoom]);
  const bounds = useCallback(
    (s: number) => boundsFor(s, size, { width, height, edge }),
    [size, width, height, edge],
  );
  const clamp = useCallback(
    (v: View) => clampView(v, size, { width, height, minZoom, maxZoom, edge }),
    [size, width, height, minZoom, maxZoom, edge],
  );

  // Past an edge, the canvas moves only a fraction as far, like pulling a spring.
  const stretch = useCallback(
    (v: View): View => {
      const b = bounds(v.s);
      const soft = (val: number, lo: number, hi: number) =>
        val < lo ? lo - (lo - val) * rubber : val > hi ? hi + (val - hi) * rubber : val;
      return { s: v.s, x: soft(v.x, b.minX, b.maxX), y: soft(v.y, b.minY, b.maxY) };
    },
    [bounds, rubber],
  );

  // After a drag, put React's position back on the canvas so it springs from
  // wherever the drag left it.
  useLayoutEffect(() => {
    if (!dragging && canvasRef.current) paintCanvas(canvasRef.current, view);
  }, [dragging, view]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // Measure the viewport. A resize can leave the canvas out of bounds or below
  // the new minimum zoom, so the view is clamped to the new size too.
  const optsRef = useRef(opts);
  useLayoutEffect(() => {
    optsRef.current = opts;
  });
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => {
      const next = { w: el.clientWidth, h: el.clientHeight };
      setSize(next);
      if (!next.w) return;
      setView((v) => {
        const c = clampView(v, next, optsRef.current);
        return c.x === v.x && c.y === v.y && c.s === v.s ? v : c;
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Zoom around a point in viewport coordinates.
  const zoomAt = useCallback(
    (factor: number, px: number, py: number) => {
      setView((v) => {
        const { lo, hi } = zoomLimits();
        const s = Math.min(hi, Math.max(lo, v.s * factor));
        const k = s / v.s;
        return clamp({ s, x: px - (px - v.x) * k, y: py - (py - v.y) * k });
      });
    },
    [clamp, zoomLimits],
  );

  // Trackpad pinch (ctrl + wheel) zooms; a plain wheel or two-finger swipe pans.
  const wheelTimer = useRef(0);
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (ignore && e.target instanceof Element && e.target.closest(ignore)) return;
      e.preventDefault();
      setWheeling(true);
      window.clearTimeout(wheelTimer.current);
      wheelTimer.current = window.setTimeout(() => setWheeling(false), WHEEL_IDLE_MS);
      const r = el.getBoundingClientRect();
      if (e.ctrlKey) {
        zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
      } else {
        setView((v) => clamp({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
      }
      onMoveRef.current?.();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.clearTimeout(wheelTimer.current);
    };
  }, [zoomAt, clamp, ignore]);

  // Drag to pan with one pointer, pinch with two.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{
    start: View;
    x: number;
    y: number;
    dist: number;
    moved: boolean;
  } | null>(null);
  const suppressClick = useRef(false);
  const lastPointer = useRef("mouse");

  const beginGesture = () => {
    const pts = [...pointers.current.values()];
    const mid = pts.reduce((a, p) => ({ x: a.x + p.x / pts.length, y: a.y + p.y / pts.length }), { x: 0, y: 0 });
    const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
    gesture.current = { start: liveView.current ?? view, x: mid.x, y: mid.y, dist, moved: gesture.current?.moved ?? false };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    lastPointer.current = e.pointerType;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (ignore && (e.target as HTMLElement).closest(ignore)) return;
    suppressClick.current = false;
    const r = e.currentTarget.getBoundingClientRect();
    pointers.current.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
    beginGesture();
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
      const { lo, hi } = zoomLimits();
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      s = Math.min(hi, Math.max(lo, g.start.s * (dist / g.dist)));
      const k = s / g.start.s;
      x = g.x - (g.x - x) * k;
      y = g.y - (g.y - y) * k;
    }
    liveView.current = stretch({ s, x: x + dx, y: y + dy });
    paintLive();
    onMoveRef.current?.();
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

  const onClickCapture = (e: ReactMouseEvent) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      e.stopPropagation();
      e.preventDefault();
    }
  };

  // The canvas moves by transform only. Undo the browser's own scrolling
  // (focus or scrollIntoView), which would throw off positions.
  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    e.currentTarget.scrollTop = 0;
    e.currentTarget.scrollLeft = 0;
  };

  const zoomButton = (factor: number) => zoomAt(factor, size.w / 2, size.h / 2);

  return {
    viewportRef,
    canvasRef,
    size,
    view,
    setView,
    dragging,
    // The board is following a drag, pinch or scroll directly (no animation).
    live: dragging || wheeling,
    clamp,
    zoomButton,
    lastPointer,
    viewportHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endPointer,
      onPointerCancel: endPointer,
      onClickCapture,
      onScroll,
    },
  };
}

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

import { destinations } from "../../data/destinations";
import type { Destination } from "../../types/portfolio";
import { transformOf, usePanZoom } from "../../hooks/usePanZoom";
import type { Size } from "../../hooks/usePanZoom";

import GameWindow from "./GameWindow";
import type { WindowDesktopProps } from "./GameWindow";
import DestinationWindow from "./DestinationWindow";

import "../../styles/advancements.css";
import worldMapIcon from "../../assets/hud/world-map.webp";
import worldMapImage from "../../assets/world-map/world-map.webp";
import mapMarker from "../../assets/world-map/map-marker.webp";
import mapMarkerSelected from "../../assets/world-map/map-marker-selected.webp";

import { playSound } from "../../utils/sound";

interface WorldMapWindowProps {
  onClose: () => void;
  desktop?: WindowDesktopProps;
}

// world-map.webp's own size. One map pixel is one canvas pixel at zoom 1.
const MAP_W = 1774;
const MAP_H = 887;
// The part of the map the old, smaller map showed (as fractions of the map).
// The window opens on it, so the map looks the same as before until you zoom.
const HOME = { cx: 0.516, cy: 0.445, w: 0.612, h: 0.719 };
// Then nudged up a little (screen pixels), to tuck the clouds above Europe
// under the window's top edge.
const HOME_NUDGE_UP = 5;
const homeZoom = ({ w, h }: Size) => Math.min(w / (HOME.w * MAP_W), h / (HOME.h * MAP_H));
// Zoomed out, the map just covers the view. Zoomed in, 3x the opening zoom.
const coverZoom = ({ w, h }: Size) => Math.max(w / MAP_W, h / MAP_H);
const maxZoom = (size: Size) => homeZoom(size) * 3;

const markerX = (d: Destination) => (d.x / 100) * MAP_W;
const markerY = (d: Destination) => (d.y / 100) * MAP_H;

export default function WorldMapWindow({
  onClose,
  desktop,
}: WorldMapWindowProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [panelSide, setPanelSide] = useState<"left" | "right">("right");
  const { viewportRef, canvasRef, size, view, setView, dragging, live, clamp, zoomButton, viewportHandlers } = usePanZoom({
    width: MAP_W,
    height: MAP_H,
    minZoom: coverZoom,
    maxZoom,
    ignore: ".destination-panel, .adv-zoom",
    // Moving the map (drag, pinch or scroll) closes the photo panel.
    onMove: () => setSelectedId(null),
  });

  // Preload destination images/GIFs when the World Map opens
  useEffect(() => {
    destinations.forEach((destination) => {
      if (!destination.image) return;

      const img = new Image();
      img.src = destination.image;
    });
  }, []);

  // Open on the old map's framing, placed before the first paint and without
  // the spring animation; that turns on once the map is in place.
  const started = useRef(false);
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    if (!size.w || started.current) return;
    started.current = true;
    const s = homeZoom(size);
    setView(clamp({ s, x: size.w / 2 - HOME.cx * MAP_W * s, y: size.h / 2 - HOME.cy * MAP_H * s - HOME_NUDGE_UP }));
    requestAnimationFrame(() => setReady(true));
  }, [size, clamp, setView]);

  const selectedDestination =
    destinations.find((destination) => destination.id === selectedId) ?? null;

  const handleSelect = (destination: Destination) => {
    playSound("openMenu");

    // The panel opens on the side away from the marker, as it sits on screen.
    const screenX = view.x + markerX(destination) * view.s;
    setPanelSide(screenX >= size.w / 2 ? "left" : "right");
    setSelectedId((current) => (current === destination.id ? null : destination.id));
  };

  // Keyboard focus on a marker that's out of view brings it to the middle.
  const revealMarker = (d: Destination) => {
    setView((v) => {
      const x = v.x + markerX(d) * v.s;
      const y = v.y + markerY(d) * v.s;
      const m = 24;
      if (x >= m && x <= size.w - m && y >= m && y <= size.h - m) return v;
      return clamp({ s: v.s, x: size.w / 2 - markerX(d) * v.s, y: size.h / 2 - markerY(d) * v.s });
    });
  };

  return (
    <GameWindow
      title="World Map"
      icon={worldMapIcon}
      onClose={onClose}
      titleId="map-window-title"
      size="map"
      desktop={desktop}
    >
      <div
        ref={viewportRef}
        className={`world-map${ready ? " world-map--ready" : ""}${dragging ? " world-map--dragging" : ""}${
          live ? " world-map--live" : ""
        }`}
        // Markers size themselves against the opening zoom (see .world-map__marker).
        style={{ "--pz-home": homeZoom(size) || 1 } as CSSProperties}
        {...viewportHandlers}
      >
        <div
          ref={canvasRef}
          className="world-map__canvas"
          style={{ width: MAP_W, height: MAP_H, transform: transformOf(view) }}
        >
          <img
            className="world-map__image"
            src={worldMapImage}
            width={MAP_W}
            height={MAP_H}
            alt=""
            aria-hidden="true"
            draggable={false}
          />

          {destinations.map((destination) => {
            const isSelected = destination.id === selectedId;

            return (
              <button
                key={destination.id}
                type="button"
                className="world-map__marker"
                style={{
                  left: markerX(destination),
                  top: markerY(destination),
                }}
                aria-pressed={isSelected}
                aria-label={`${destination.name}, ${destination.country}`}
                onClick={() => handleSelect(destination)}
                onFocus={(e) => {
                  if (e.currentTarget.matches(":focus-visible")) revealMarker(destination);
                }}
              >
                <img
                  className="world-map__marker-icon"
                  src={isSelected ? mapMarkerSelected : mapMarker}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                />
              </button>
            );
          })}
        </div>

        <div className="adv-zoom world-map__zoom">
          <button type="button" className="adv-zoom__button" aria-label="Zoom in" onClick={() => zoomButton(1.25)}>
            +
          </button>
          <button type="button" className="adv-zoom__button" aria-label="Zoom out" onClick={() => zoomButton(0.8)}>
            −
          </button>
        </div>

        {selectedDestination && (
          <DestinationWindow
            destination={selectedDestination}
            align={panelSide}
            onClose={() => setSelectedId(null)}
          />
        )}
      </div>
    </GameWindow>
  );
}

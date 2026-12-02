import { useState } from "react";
import { destinations } from "../../data/destinations";
import type { Destination, TravelRegion } from "../../types/portfolio";
import GameWindow from "./GameWindow";
import worldMapIcon from "../../assets/hud/world-map.webp";
import { playSound } from "../../utils/sound";

// The World Map's phone version: the map itself is too small to use on a phone,
// so places show as a collection of photo slots grouped by region.

const REGIONS: TravelRegion[] = [
  "Canada",
  "United States",
  "Mexico & Caribbean",
  "Asia",
];

interface TravelBookWindowProps {
  onClose: () => void;
}

function Postcard({ destination }: { destination: Destination }) {
  return (
    <article className="postcard">
      <div className="postcard__photo">
        {destination.image && (
          <img src={destination.image} alt="" decoding="async" />
        )}
        <span className="postcard__nameplate">{destination.name}</span>
      </div>
      {destination.description && (
        <p className="postcard__caption">{destination.description}</p>
      )}
    </article>
  );
}

export default function TravelBookWindow({ onClose }: TravelBookWindowProps) {
  const [selected, setSelected] = useState<Destination | null>(null);
  const discovered = `${destinations.length} / ${destinations.length} places discovered`;

  return (
    <GameWindow
      title="Travel Book"
      icon={worldMapIcon}
      onClose={onClose}
      titleId="travel-book-title"
    >
      <div className="travel-book">
        {selected ? (
          <>
            <button
              type="button"
              className="inventory-category-button travel-book__back"
              onClick={() => {
                playSound("closeMenu");
                setSelected(null);
              }}
            >
              ◀ Back
            </button>
            <Postcard destination={selected} />
          </>
        ) : (
          <>
            <div className="travel-progress" aria-label={discovered}>
              <span className="travel-progress__label">EXP</span>
              <span className="travel-progress__track">
                <span className="travel-progress__fill" />
                <span className="travel-progress__text">{discovered}</span>
              </span>
            </div>

            {REGIONS.map((region) => {
              const places = destinations.filter((d) => d.region === region);
              if (places.length === 0) return null;
              return (
                <section key={region} className="travel-region">
                  <h4 className="travel-region__heading">{region}</h4>
                  <ul className="travel-slots">
                    {places.map((destination) => (
                      <li key={destination.id}>
                        <button
                          type="button"
                          className="travel-slot"
                          aria-label={destination.name}
                          onClick={() => {
                            playSound("openMenu");
                            setSelected(destination);
                          }}
                        >
                          <span className="travel-slot__frame">
                            {destination.image && (
                              <img
                                src={destination.image}
                                alt=""
                                loading="lazy"
                                decoding="async"
                              />
                            )}
                          </span>
                          <span className="travel-slot__name">
                            {destination.name.split(",")[0]}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </>
        )}
      </div>
    </GameWindow>
  );
}

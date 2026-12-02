import torontoWorldBackground from "../../assets/backgrounds/toronto-world.webp";
import torontoWorldBackgroundMobile from "../../assets/backgrounds/toronto-world-mobile.webp";
import torontoWorldBackgroundTabletLandscape from "../../assets/backgrounds/toronto-world-tablet-landscape.webp";
import torontoWorldBackgroundTabletPortrait from "../../assets/backgrounds/toronto-world-tablet-portrait.webp";
import PlayerCharacter from "./PlayerCharacter";
import PetSprite from "./PetSprite";

export default function GameWorld() {
  return (
    <div className="game-world">
      {/* Background image and characters share this frame so both scale/crop together
          as one unit; percentage positions inside it stay pinned to the same spot in
          the art regardless of viewport aspect ratio. */}
      <div className="world-frame">
        {/* <picture> makes the browser download only the background that fits the
            screen. These media queries must match the breakpoints in game.css. */}
        <picture>
          <source
            media="(max-width: 768px)"
            srcSet={torontoWorldBackgroundMobile}
          />
          <source
            media="(min-width: 769px) and (max-width: 1180px) and (orientation: landscape)"
            srcSet={torontoWorldBackgroundTabletLandscape}
          />
          <source
            media="(min-width: 769px) and (max-width: 1180px) and (orientation: portrait)"
            srcSet={torontoWorldBackgroundTabletPortrait}
          />
          <img
            className="world-frame__image"
            src={torontoWorldBackground}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
          />
        </picture>

        <div className="world-stage">
          <PlayerCharacter />
          <PetSprite />
        </div>
      </div>

      <div className="world-intro">
        <h1 className="world-name">
          <span className="world-name__word">Andrae</span>
          <span className="world-name__word">Cari</span>
        </h1>
        <p className="world-subtitle">
          <span className="world-subtitle__word">Software</span>
          <span className="world-subtitle__word">Engineer</span>
        </p>
      </div>
    </div>
  );
}

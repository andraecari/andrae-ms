import { experience } from "../../data/experience";
import GameWindow from "./GameWindow";
import type { WindowDesktopProps } from "./GameWindow";
import questsIcon from "../../assets/hud/quests.webp";
import questCompletedIcon from "../../assets/quests/quest-completed.webp";
import questInProgressIcon from "../../assets/quests/quest-in-progress.webp";
import Badge from "../ui/Badge";
import questNewsIcon from "../../assets/quests/quest-news.webp";

interface QuestWindowProps {
  onClose: () => void;
  desktop?: WindowDesktopProps;
}

export default function QuestWindow({ onClose, desktop }: QuestWindowProps) {
  const cleared = experience.filter((e) => e.status === "completed").length;
  const active = experience.filter((e) => e.status === "in-progress").length;

  return (
    <GameWindow
      title="Quests"
      icon={questsIcon}
      onClose={onClose}
      titleId="quests-window-title"
      desktop={desktop}
    >
      <div className="quest-header">
        <span className="quest-header__marker" aria-hidden="true">
          !
        </span>
        <h3 className="quest-header__title">Quest Log</h3>
        <div className="quest-header__badges">
          {active > 0 && <Badge tone="gold">{active} active</Badge>}
          <Badge tone="green">{cleared} cleared</Badge>
        </div>
      </div>

      {/* The list scrolls inside a fixed-height area above the flavor line, and
          rows fade out at the bottom edge as they scroll toward it. */}
      <div className="quest-log-viewport">
        <div className="quest-log-scroll">
          <ul className="quest-log">
            {experience.map((entry) => (
              <li key={entry.id} className="quest-log__entry">
                <span className="quest-log__icon-wrap" aria-hidden="true">
                  <img
                    className="quest-log__icon"
                    src={
                      entry.status === "completed"
                        ? questCompletedIcon
                        : questInProgressIcon
                    }
                    alt=""
                  />
                  {entry.status === "in-progress" && (
                    <>
                      <span className="quest-log__sparkle" />
                      <span className="quest-log__sparkle quest-log__sparkle--late" />
                    </>
                  )}
                </span>
                <span className="quest-log__year">{entry.period}</span>
                <span className="quest-log__details">
                  <span className="quest-log__title">{entry.title}</span>
                  <span className="quest-log__role">{entry.role}</span>
                </span>
                {entry.newsUrl && (
                  <a
                    className="icon-button quest-log__news"
                    href={entry.newsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Read article about ${entry.title}`}
                  >
                    <img
                      className="icon-button__icon"
                      src={questNewsIcon}
                      alt=""
                      aria-hidden="true"
                    />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="quest-log__flavor">&ldquo;New areas, new challenges.&rdquo;</p>
    </GameWindow>
  );
}

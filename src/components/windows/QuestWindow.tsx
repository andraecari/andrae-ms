import { experience } from "../../data/experience";
import GameWindow from "./GameWindow";
import type { WindowDesktopProps } from "./GameWindow";
import questsIcon from "../../assets/hud/quests.webp";
import questCompletedIcon from "../../assets/quests/quest-completed.webp";
import questInProgressIcon from "../../assets/quests/quest-in-progress.webp";
import questNewsIcon from "../../assets/quests/quest-news.webp";

interface QuestWindowProps {
  onClose: () => void;
  desktop?: WindowDesktopProps;
}

export default function QuestWindow({ onClose, desktop }: QuestWindowProps) {
  return (
    <GameWindow
      title="Quests"
      icon={questsIcon}
      onClose={onClose}
      titleId="quests-window-title"
      desktop={desktop}
    >
      {/* The list scrolls inside a fixed-height area; the flavor line stays pinned
          at the bottom and rows fade out as they scroll behind it. */}
      <div className="quest-log-scroll">
        <ul className="quest-log">
          {experience.map((entry) => (
            <li key={entry.id} className="quest-log__entry">
              <img
                className="quest-log__icon"
                src={
                  entry.status === "completed"
                    ? questCompletedIcon
                    : questInProgressIcon
                }
                alt=""
                aria-hidden="true"
              />
              <span className="quest-log__year">{entry.period}</span>
              <span className="quest-log__details">
                <span className="quest-log__title">{entry.title}</span>
                <span className="quest-log__role">{entry.role}</span>
              </span>
              {entry.newsUrl && (
                <a
                  className="quest-log__news"
                  href={entry.newsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Read article about ${entry.title}`}
                >
                  <img
                    className="quest-log__news-icon"
                    src={questNewsIcon}
                    alt=""
                    aria-hidden="true"
                  />
                </a>
              )}
            </li>
          ))}
        </ul>

        <div className="quest-log__footer">
          <p className="quest-log__flavor">&ldquo;New areas, new challenges.&rdquo;</p>
        </div>
      </div>
    </GameWindow>
  );
}

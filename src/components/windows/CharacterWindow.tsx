import { useState } from "react";
import type { KeyboardEvent } from "react";
import type { CharacterStat } from "../../types/portfolio";
import AdvancementTree from "./AdvancementTree";
import SchoolWindow from "./SchoolWindow";
import GameWindow from "./GameWindow";
import type { WindowDesktopProps } from "./GameWindow";
import characterIcon from "../../assets/hud/character.webp";
import andraeIdle from "../../assets/characters/andrae-idle.webp";
import questsIcon from "../../assets/hud/quests.webp";
import inventoryIcon from "../../assets/hud/inventory.webp";
import worldMapIcon from "../../assets/hud/world-map.webp";
import projectsIcon from "../../assets/inventory/inventory-projects.webp";
import { experience } from "../../data/experience";
import { projects } from "../../data/projects";
import { skillCategories } from "../../data/skills";
import { destinations } from "../../data/destinations";
import { playSound } from "../../utils/sound";

interface CharacterWindowProps {
  onClose: () => void;
  desktop?: WindowDesktopProps;
}

const stats: CharacterStat[] = [
  { label: "Curiosity", value: 10 },
  { label: "Problem Solving", value: 10 },
  { label: "Creativity", value: 9 },
  { label: "People", value: 9 },
  { label: "Travel", value: 8 },
  { label: "Sleep Schedule", value: 3 },
  { label: "Fall Damage", value: 2 },
];

type CharacterTab = "about" | "stats" | "school";

// Adventure record: counts pulled from the rest of the site, so they stay current.
// Projects and skills are a curated selection, so they read as "at least".
const records = [
  {
    icon: questsIcon,
    label: "Quests cleared",
    short: "Quests",
    value: experience.filter((e) => e.status === "completed").length,
  },
  {
    icon: projectsIcon,
    label: "Projects",
    short: "Projects",
    value: `${projects.length}+`,
  },
  {
    icon: inventoryIcon,
    label: "Skills",
    short: "Skills",
    value: `${skillCategories.reduce((sum, g) => sum + g.skills.length, 0)}+`,
  },
  {
    icon: worldMapIcon,
    label: "Places visited",
    short: "Places",
    value: destinations.length,
  },
];

function statTier(value: number) {
  if (value <= 3) return "low";
  if (value <= 5) return "fair";
  if (value <= 7) return "mid";
  if (value === 8) return "good";
  if (value === 9) return "great";
  return "max";
}

const TABS: { id: CharacterTab; label: string }[] = [
  { id: "about", label: "About" },
  { id: "school", label: "School" },
  { id: "stats", label: "Stats" },
];

export default function CharacterWindow({ onClose, desktop }: CharacterWindowProps) {
  const [activeTab, setActiveTab] = useState<CharacterTab>("about");
  const [schoolExpanded, setSchoolExpanded] = useState(false);

  const selectTab = (tabId: CharacterTab) => {
    playSound("openMenu");
    setActiveTab(tabId);
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const currentIndex = TABS.findIndex((tab) => tab.id === activeTab);
    const nextIndex =
      event.key === "ArrowRight"
        ? (currentIndex + 1) % TABS.length
        : (currentIndex - 1 + TABS.length) % TABS.length;
    selectTab(TABS[nextIndex].id);
  };

  return (
    <GameWindow
      title="Character"
      icon={characterIcon}
      onClose={onClose}
      titleId="character-window-title"
      size="medium"
      desktop={desktop}
    >
      <div className="character-window">
        <div className="character-profile">
          <div className="character-profile__portrait">
            <img
              className="character-profile__sprite"
              src={andraeIdle}
              alt=""
              aria-hidden="true"
            />
          </div>
          <div className="character-profile__info">
            <span className="character-profile__kicker">Player</span>
            <h3 className="character-profile__name">Andrae Cari</h3>
            <dl className="character-profile__sheet">
              <dt>Class</dt>
              <dd>Software Engineer Intern</dd>
              <dt>Guild</dt>
              <dd>Shopify</dd>
              <dt>Home</dt>
              <dd>Toronto, Canada</dd>
            </dl>
            <p className="character-profile__tagline">
              &ldquo;Still figuring things out, but that&apos;s the fun
              part.&rdquo;
            </p>
          </div>
        </div>

        <ul className="character-records">
          {records.map((record) => (
            <li key={record.label} className="character-records__item">
              <img
                className="character-records__icon"
                src={record.icon}
                alt=""
                aria-hidden="true"
              />
              <span className="character-records__value">{record.value}</span>
              {/* Full label on desktop; one word on top of the tile on phones. */}
              <span className="character-records__label">{record.label}</span>
              <span
                className="character-records__label character-records__label--short"
                aria-hidden="true"
              >
                {record.short}
              </span>
            </li>
          ))}
        </ul>

        <div className="character-tabs">
          <div
            role="tablist"
            aria-label="Character sections"
            className="character-tabs__list"
            onKeyDown={handleTabKeyDown}
          >
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`character-tab-${tab.id}`}
                aria-selected={activeTab === tab.id}
                aria-controls={`character-panel-${tab.id}`}
                tabIndex={activeTab === tab.id ? 0 : -1}
                className={`character-tabs__tab${
                  activeTab === tab.id ? " character-tabs__tab--active" : ""
                }`}
                onClick={() => selectTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "about" && (
            <div
              role="tabpanel"
              id="character-panel-about"
              aria-labelledby="character-tab-about"
              className="character-tabpanel"
            >
              <p className="character-window__bio">
                I get really into things! If I have an idea or find something interesting, 
                there’s a good chance I’ll go down a rabbit hole trying to learn everything 
                about it or build it myself.
                <br></br><br></br>
                Outside of code, I love travelling, spending time with the 
                people I care about, and firing up the BBQ for everyone!
              </p>
            </div>
          )}

          {activeTab === "school" && (
            <div
              role="tabpanel"
              id="character-panel-school"
              aria-labelledby="character-tab-school"
              className="character-tabpanel character-tabpanel--tree"
            >
              <AdvancementTree
                onExpand={() => {
                  playSound("openMenu");
                  setSchoolExpanded(true);
                }}
              />
            </div>
          )}

          {schoolExpanded && (
            <SchoolWindow onClose={() => setSchoolExpanded(false)} />
          )}

          {activeTab === "stats" && (
            <div
              role="tabpanel"
              id="character-panel-stats"
              aria-labelledby="character-tab-stats"
              className="character-tabpanel"
            >
              <ul className="stat-list">
                {stats.map((stat) => (
                  <li key={stat.label} className="stat-list__item">
                    <span className="stat-list__label">{stat.label}</span>
                    <span
                      className={`stat-list__bar stat-list__bar--tier-${statTier(stat.value)}`}
                      role="img"
                      aria-label={`${stat.label}: ${stat.value} out of 10`}
                    >
                      {Array.from({ length: 10 }, (_, index) => (
                        <span
                          key={index}
                          className={`stat-list__segment${
                            index < stat.value
                              ? " stat-list__segment--filled"
                              : ""
                          }`}
                        />
                      ))}
                    </span>
                    <span className="stat-list__value" aria-hidden="true">
                      {stat.value}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </GameWindow>
  );
}

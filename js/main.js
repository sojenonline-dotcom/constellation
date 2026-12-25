import { createState } from "./engine/state.js";
import { showScreen, renderMap } from "./engine/scenes.js";
import { playMoonGate } from "./games/moon-gate.js";
import { playGarden } from "./games/garden.js";
import { playObservatory } from "./games/observatory.js";
import { playArchive } from "./games/archive.js";
import { playConstellation } from "./games/constellation.js";
import { openEnvelope } from "./engine/letter.js";
import { celebrate } from "./engine/celebrate.js";

const EDITION_PATH = "editions/celestial/edition.json";
const byId = (id) => document.getElementById(id);

function createStars(count) {
  const field = byId("starfield");
  for (let i = 0; i < count; i++) {
    const star = document.createElement("span");
    const size = Math.random() * 2 + 1;
    star.className = "star";
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.animationDelay = `${Math.random() * 5}s`;
    field.appendChild(star);
  }
}

function startGame(edition) {
  const state = createState(edition.id);

  document.title = edition.title;
  byId("game-title").textContent = edition.title;
  byId("game-tagline").textContent = edition.tagline;
  byId("intro-heading").textContent =
    edition.introHeading.replace("{name}", edition.recipientName);

  byId("intro-text").replaceChildren(...edition.intro.map((line) => {
    const paragraph = document.createElement("p");
    paragraph.textContent = line;
    return paragraph;
  }));

  const updateStartLabel = () => {
    byId("start-button").textContent =
      state.introSeen ? edition.continueLabel : edition.startLabel;
  };

    const games = { gate: playMoonGate, garden: playGarden, observatory: playObservatory, archive: playArchive, constellation: playConstellation };

  const showEnvelope = () => {
    openEnvelope(edition, openMap);
    showScreen("level-screen");
  };

  const openMap = () => {
    renderMap(edition.levels, state, (level) => {
      const play = games[level.id];
      if (!play) return;
      const screen = byId("level-screen");
      screen.onkeydown = null;
        play(level, () => {
        state.completeLevel(level.id);
        screen.lastElementChild.disabled = true;
        const marker = screen.querySelector("h2");
        setTimeout(() => {
          if (!marker.isConnected || screen.hidden) return;
          const number = edition.levels.indexOf(level) + 1;
          const next = edition.levels[number];
          celebrate(
            next ? `Star ${number} of ${edition.levels.length} restored` : "The sky is whole again",
            next ? `Your path now leads to ${next.name}.` : "Something has been waiting for you…",
            next ? openMap : showEnvelope
          );
        }, 2000);
      }, openMap);
      const teaser = document.createElement("p");
      teaser.className = "teaser";
      teaser.textContent = level.teaser;
      screen.querySelector("h2").after(teaser);
      showScreen("level-screen");
    });

    if (edition.levels.every((level) => state.isCompleted(level.id))) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "✉️ Open your envelope";
      button.addEventListener("click", showEnvelope);
      const item = document.createElement("li");
      item.appendChild(button);
      byId("level-list").appendChild(item);
    }
    byId("map-message").textContent = "";
    showScreen("map-screen");
  };

  updateStartLabel();
  byId("start-button").disabled = false;

  byId("start-button").addEventListener("click", () => {
    if (state.introSeen) openMap();
    else showScreen("intro-screen");
  });

  byId("enter-button").addEventListener("click", () => {
    state.markIntroSeen();
    openMap();
  });

  byId("back-button").addEventListener("click", () => {
    updateStartLabel();
    showScreen("title-screen");
  });

  byId("reset-button").addEventListener("click", () => {
    const button = byId("reset-button");
    if (button.dataset.armed) {
      state.reset();
      delete button.dataset.armed;
      button.textContent = "Erase progress";
      updateStartLabel();
      showScreen("title-screen");
    } else {
      button.dataset.armed = "true";
      button.textContent = "Tap again to erase";
    }
  });
}

async function init() {
  createStars(90);
  try {
    const response = await fetch(EDITION_PATH);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    startGame(await response.json());
  } catch (error) {
    byId("game-tagline").textContent =
      "The story could not load. Check the Console (F12).";
    console.error(error);
  }
}

init();
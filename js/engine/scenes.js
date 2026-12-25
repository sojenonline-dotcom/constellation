import { celebrate } from "./celebrate.js";

export function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach((screen) => {
    screen.hidden = screen.id !== screenId;
  });
  const heading = document.querySelector(`#${screenId} h2`);
  if (heading) heading.focus();
}

export function renderMap(levels, state, onSelect) {
    document.getElementById("fragment-count").append(
    document.createElement("br"),
    ...levels.map((level) => {
      const star = document.createElement("span");
      star.className = state.isCompleted(level.id) ? "fragment-star collected" : "fragment-star";
      return star;
    })
  );

  document.getElementById("fragment-count").textContent =
    `${state.fragmentCount} of ${levels.length} fragments found`;

  const list = document.getElementById("level-list");
  list.replaceChildren();

  levels.forEach((level, index) => {
    const unlocked = state.isUnlocked(levels, index);
    const button = document.createElement("button");
    button.type = "button";
    button.disabled = !unlocked;

    let status = unlocked ? "open" : "locked";
    if (state.isCompleted(level.id)) status = "restored";
    button.textContent = `${level.name} (${status})`;
        button.addEventListener("click", () =>
      celebrate(level.name, level.teaser, () => onSelect(level), 1600));

    const item = document.createElement("li");
    item.appendChild(button);
        const teaser = document.createElement("p");
    teaser.className = "teaser";
    teaser.textContent = level.teaser;
    
    item.appendChild(teaser);
    list.appendChild(item);
  });
}
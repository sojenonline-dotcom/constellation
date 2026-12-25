const PHASES = [
  ["🌑", "New moon"], ["🌒", "Waxing crescent"], ["🌓", "First quarter"],
  ["🌔", "Waxing gibbous"], ["🌕", "Full moon"], ["🌖", "Waning gibbous"],
  ["🌗", "Last quarter"], ["🌘", "Waning crescent"]
];

function make(tag, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

function makeButton(text, onClick, className = "") {
  const button = make("button", text, className);
  button.type = "button";
  button.addEventListener("click", onClick);
  return button;
}

export function playMoonGate(level, onSolve, onExit) {
  const screen = document.getElementById("level-screen");
  const puzzle = level.puzzle;
  const settings = puzzle.answer.map(() => 0);

  const heading = make("h2", level.name);
  heading.tabIndex = -1;

  const message = make("p", "", "level-message");
  message.setAttribute("aria-live", "polite");

  const objects = make("div", "", "row");
  puzzle.objects.forEach((object) => {
    objects.append(makeButton(object.name, () => {
      message.textContent = object.text;
    }));
  });

  const dials = make("div", "", "row");
  settings.forEach((_, index) => {
    const icon = make("span", "", "moon");
    const label = make("span");
    const dial = makeButton("", () => {
      settings[index] = (settings[index] + 1) % PHASES.length;
      draw();
    }, "dial");

    function draw() {
      [icon.textContent, label.textContent] = PHASES[settings[index]];
    }

    draw();
    dial.append(icon, label);
    dials.append(dial);
  });

  const openButton = makeButton("Open the gate", () => {
    const correct = puzzle.answer.every((value, i) => value === settings[i]);
    if (!correct) {
      message.textContent = puzzle.wrongText;
      return;
    }
    message.textContent = puzzle.successText;
    openButton.disabled = true;
    onSolve();
  });

  screen.replaceChildren(
    heading,
    make("p", puzzle.instructions),
    objects,
    dials,
    message,
    openButton,
    makeButton("Back to the star map", onExit)
  );
}
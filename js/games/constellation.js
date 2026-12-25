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

export function playConstellation(level, onSolve, onExit) {
  const screen = document.getElementById("level-screen");
  const puzzle = level.puzzle;
  const heading = make("h2", level.name);
  heading.tabIndex = -1;
  const message = make("p", "", "level-message");
  message.setAttribute("aria-live", "polite");

  const sky = make("div", "", "sky");
  const svgSpace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgSpace, "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  const line = document.createElementNS(svgSpace, "polyline");
  svg.append(line);
  sky.append(svg);

  let step = 0;
  const points = [];

  const stars = puzzle.stars.map((star, index) => {
    const button = makeButton(star.icon, () => {
      if (index !== step) {
        step = 0;
        points.length = 0;
        line.setAttribute("points", "");
        stars.forEach((s) => s.classList.remove("lit"));
        message.textContent = puzzle.wrongText;
        return;
      }
      step += 1;
      points.push(`${star.x},${star.y}`);
      line.setAttribute("points", points.join(" "));
      button.classList.add("lit");
      message.textContent = star.text;

      if (step === puzzle.stars.length) {
        sky.classList.add("complete");
        stars.forEach((s) => { s.disabled = true; });
        message.textContent = puzzle.successText;
        onSolve();
      }
    }, "sky-star");

    button.style.left = `${star.x}%`;
    button.style.top = `${star.y}%`;
    button.setAttribute("aria-label", star.name);
    sky.append(button);
    return button;
  });

  screen.replaceChildren(heading, make("p", puzzle.instructions), sky, message,
    makeButton("Back to the star map", onExit));
}
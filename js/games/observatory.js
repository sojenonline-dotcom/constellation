function make(tag, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

function makeButton(text, onClick) {
  const button = make("button", text);
  button.type = "button";
  button.addEventListener("click", onClick);
  return button;
}

const clean = (text) =>
  text.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim().replace(/^(a|an|the) /, "");

export function playObservatory(level, onSolve, onExit) {
  const screen = document.getElementById("level-screen");
  const puzzle = level.puzzle;
  const heading = make("h2", level.name);
  heading.tabIndex = -1;
  const prompt = make("p");
  const area = make("div", "", "row");
  const message = make("p", "", "level-message");
  message.setAttribute("aria-live", "polite");
  screen.replaceChildren(heading, prompt, area, message,
    makeButton("Back to the star map", onExit));

  let step = 0;

  function next() {
    step += 1;
    if (step < puzzle.steps.length) {
      message.textContent = puzzle.correctText;
      showStep();
      return;
    }
    prompt.textContent = "";
    area.replaceChildren();
    message.textContent = puzzle.successText;
    onSolve();
  }

  function check(correct) {
    if (correct) next();
    else message.textContent = puzzle.wrongText;
  }

  function showStep() {
    const current = puzzle.steps[step];
    prompt.textContent = current.question;

    if (current.choices) {
      area.replaceChildren(...current.choices.map((choice) =>
        makeButton(choice, () => check(choice === current.answer))
      ));
      return;
    }

    const input = make("input", "", "riddle-input");
    input.setAttribute("aria-label", "Your answer");
    input.placeholder = "Type your answer";
    const submit = () =>
      check(current.answers.map(clean).includes(clean(input.value)));
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") submit();
    });
    area.replaceChildren(input, makeButton("Answer", submit));
    input.focus();
  }

  showStep();
}
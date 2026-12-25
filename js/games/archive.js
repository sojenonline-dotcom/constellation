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

export function playArchive(level, onSolve, onExit) {
  const screen = document.getElementById("level-screen");
  const puzzle = level.puzzle;
  const heading = make("h2", level.name);
  heading.tabIndex = -1;
  const prompt = make("p", puzzle.instructions);
  const area = make("div", "", "cards");
  const message = make("p", "", "level-message");
  message.setAttribute("aria-live", "polite");
  screen.replaceChildren(heading, prompt, area, message,
    makeButton("Back to the star map", onExit));

  const deck = [...puzzle.symbols, ...puzzle.symbols];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  let first = null;
  let busy = false;
  let pairs = 0;

  function hide(card) {
    card.textContent = "✦";
    card.setAttribute("aria-label", "Hidden card");
  }

  function flip(card, symbol) {
    if (busy || card === first?.card) return;
    card.textContent = symbol;
    card.removeAttribute("aria-label");

    if (!first) {
      first = { card, symbol };
      return;
    }

    const previous = first;
    first = null;

    if (previous.symbol !== symbol) {
      busy = true;
      setTimeout(() => {
        hide(card);
        hide(previous.card);
        busy = false;
      }, 900);
      return;
    }

    [card, previous.card].forEach((matched) => {
      matched.disabled = true;
      matched.classList.add("matched");
    });
    pairs += 1;
    if (pairs === puzzle.symbols.length) setTimeout(showBooks, 700);
  }

  function showBooks() {
    prompt.textContent = puzzle.choiceText;
    area.className = "row";
    const books = puzzle.books.map((book) =>
      makeButton(book.title, () => {
        message.textContent = `${book.text} ${puzzle.successText}`;
        books.forEach((button) => { button.disabled = true; });
        onSolve();
      })
    );
    area.replaceChildren(...books);
  }

  deck.forEach((symbol) => {
    const card = makeButton("", () => flip(card, symbol), "card");
    hide(card);
    area.append(card);
  });
}
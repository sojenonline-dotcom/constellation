import { decryptLetter } from "./crypto.js";

const LETTER_PATH = "editions/celestial/letter.enc.json";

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

export function renderLetter(letter) {
  const paper = make("article", "", "paper");
  paper.append(
    make("p", letter.greeting, "script"),
    make("div", letter.body, "letter-body"),
    make("p", letter.signature, "script signature")
  );
  return paper;
}

export function openEnvelope(edition, onExit) {
  const screen = document.getElementById("level-screen");
  screen.onkeydown = null;
  document.body.classList.add("quiet");

  const leave = () => {
    window.onscroll = null;
    document.body.classList.remove("quiet");
    onExit();
  };
  const back = makeButton("Back to the star map", leave, "no-print");

  const heading = make("h2", "A letter among the stars");
  heading.tabIndex = -1;
  const intro = make("p", edition.envelopeText || "This was written for you. Take your time.");
  const message = make("p", "", "level-message");
  message.setAttribute("aria-live", "polite");

  const input = make("input", "", "riddle-input");
  input.placeholder = "Enter the seal word";
  input.setAttribute("aria-label", "Seal word");
  const form = make("div", "", "row");
  form.hidden = true;

  const envelope = makeButton("", () => {
    form.hidden = false;
    input.focus();
  }, "envelope");
  envelope.setAttribute("aria-label", "Sealed envelope");

  async function unlock() {
    message.textContent = "Opening…";
    let letter;
    try {
      const response = await fetch(LETTER_PATH, { cache: "no-store" });
      if (!response.ok) {
        message.textContent = "The letter has not been placed here yet.";
        return;
      }
      letter = await decryptLetter(await response.json(), input.value);
    } catch (error) {
      message.textContent = "The seal holds. Check the word and try again.";
      return;
    }
    message.textContent = "";
    envelope.classList.add("open");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => {
      if (envelope.isConnected) read(letter);
    }, still ? 0 : 1400);
  }

  function read(letter) {
    const bar = make("div", "", "read-bar no-print");
    screen.replaceChildren(bar, renderLetter(letter),
      makeButton("Read again from the top", () => window.scrollTo(0, 0), "no-print"),
      makeButton("Print", () => window.print(), "no-print"),
      back);
    window.onscroll = () => {
      if (screen.hidden) return;
      const total = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = `${total > 0 ? (scrollY / total) * 100 : 100}%`;
    };
    window.scrollTo(0, 0);
  }

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") unlock();
  });
  form.append(input, makeButton("Break the seal", unlock));
  screen.replaceChildren(heading, intro, envelope, form, message, back);
}
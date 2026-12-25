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

export function playGarden(level, onSolve, onExit) {
  const screen = document.getElementById("level-screen");
  const puzzle = level.puzzle;
  const heading = make("h2", level.name);
  heading.tabIndex = -1;
  const instructions = make("p");
  const area = make("div");
  const message = make("p", "", "level-message");
  message.setAttribute("aria-live", "polite");

  screen.onkeydown = null;
  screen.replaceChildren(heading, instructions, area, message,
    makeButton("Back to the star map", onExit));

  function searchStage() {
    instructions.textContent =
      `${puzzle.searchText} ${puzzle.targets.map((t) => t.icon).join(" ")}`;
    const tiles = [...puzzle.targets];
    while (tiles.length < 36) {
      const icon = puzzle.decoys[Math.floor(Math.random() * puzzle.decoys.length)];
      tiles.push({ icon });
    }
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }

    let found = 0;
    area.className = "garden";
    area.replaceChildren(...tiles.map((tile) => {
      const button = makeButton(tile.icon, () => {
        if (!tile.text) {
          message.textContent = "Only petals and leaves here.";
          return;
        }
        button.disabled = true;
        found += 1;
        message.textContent = tile.text;
        if (found === puzzle.targets.length) {
          area.after(nextButton);
          nextButton.focus();
        }
      }, "tile");
      return button;
    }));
  }

  const nextButton = makeButton("Follow the firefly", () => {
    nextButton.remove();
    mazeStage();
  });

  function mazeStage() {
    instructions.textContent = puzzle.mazeText;
    message.textContent = "";
    const rows = puzzle.maze;
    let position = { row: 0, col: 0 };
    let solved = false;

    const board = make("div", "", "maze");
    board.style.gridTemplateColumns = `repeat(${rows[0].length}, 1fr)`;

    function draw() {
      board.replaceChildren(...rows.flatMap((line, row) =>
        [...line].map((cell, col) => {
          const here = row === position.row && col === position.col;
          const icon = here ? "✨" : cell === "G" ? "🏮" : "";
          return make("span", icon, cell === "#" ? "cell wall" : "cell");
        })
      ));
    }

    function move(rowStep, colStep) {
      if (solved) return;
      const row = position.row + rowStep;
      const col = position.col + colStep;
      const cell = rows[row]?.[col];
      if (!cell || cell === "#") return;
      position = { row, col };
      draw();
      if (cell === "G") {
        solved = true;
        message.textContent = puzzle.successText;
        onSolve();
      }
    }

    const moves = {
      ArrowUp: ["↑", -1, 0], ArrowLeft: ["←", 0, -1],
      ArrowDown: ["↓", 1, 0], ArrowRight: ["→", 0, 1]
    };
    const pad = make("div", "", "row");
    Object.entries(moves).forEach(([key, [arrow, r, c]]) => {
      const button = makeButton(arrow, () => move(r, c));
      button.setAttribute("aria-label", key.replace("Arrow", "Move "));
      pad.append(button);
    });

    screen.onkeydown = (event) => {
      if (!moves[event.key]) return;
      event.preventDefault();
      move(moves[event.key][1], moves[event.key][2]);
    };

    area.className = "";
    area.replaceChildren(board, pad);
    draw();
    pad.firstChild.focus();
  }

  searchStage();
}
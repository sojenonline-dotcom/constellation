export function celebrate(title, subtitle, onCovered, hold = 3000) {
  if (document.querySelector(".celebrate")) return;

  const overlay = document.createElement("div");
  overlay.className = "celebrate";
  overlay.setAttribute("role", "status");
  overlay.style.setProperty("--hold", `${hold}ms`);

  const orb = document.createElement("div");
  orb.className = "orb";
  const heading = document.createElement("h2");
  heading.textContent = title;
  const line = document.createElement("div");
  line.className = "celebrate-line";
  const text = document.createElement("p");
  text.textContent = subtitle;

  overlay.append(orb, heading, line, text);
  document.body.append(overlay);

  setTimeout(() => {
    onCovered();
    window.scrollTo(0, 0);
    overlay.classList.add("leaving");
    setTimeout(() => overlay.remove(), 900);
  }, hold);
}
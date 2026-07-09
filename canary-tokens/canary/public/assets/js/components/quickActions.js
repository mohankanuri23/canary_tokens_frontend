import { createEl } from "./dom.js";

function Chevron() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("d", "M9 18l6-6-6-6");
  svg.append(p);
  return svg;
}

export function renderQuickActions({ onCreateToken, onManageTokens } = {}) {
  const root = document.getElementById("quickActions");
  if (!root) return;
  root.innerHTML = "";

  const card = createEl("div", { className: "card qaCard" });
  card.append(createEl("div", { className: "qaCard__title", textContent: "Quick Actions" }));

  const stack = createEl("div", { className: "qaStack" });

  const createBtn = createEl("button", { className: "qaBtn qaBtn--green", type: "button" });
  const createText = createEl("div");
  createText.append(
    createEl("div", { textContent: "Create New Token", style: "font-size:14px;font-weight:900;" }),
    createEl("small", { textContent: "Deploy deception asset" })
  );
  const che1 = createEl("div", { className: "chev" });
  che1.append(Chevron());
  createBtn.append(createText, che1);
  createBtn.addEventListener("click", () => onCreateToken?.());

  const manageBtn = createEl("button", { className: "qaBtn qaBtn--blue", type: "button" });
  manageBtn.innerHTML = "";
  const manageText = createEl("div");
  manageText.append(
    createEl("div", { textContent: "Manage Tokens", style: "font-size:14px;font-weight:900;" }),
    createEl("small", { textContent: "View deployed canaries" })
  );
  const che2 = createEl("div", { className: "chev" });
  che2.append(Chevron());
  manageBtn.append(manageText, che2);
  manageBtn.addEventListener("click", () => onManageTokens?.());

  stack.append(createBtn, manageBtn);
  card.append(stack);
  root.append(card);
}


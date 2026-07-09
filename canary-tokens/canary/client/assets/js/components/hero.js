import { createEl } from "./dom.js";

export function renderHero({ title, subtitle, primaryCta, onPrimaryCta } = {}) {
  const hero = document.getElementById("hero");
  if (!hero) return;

  const wrap = createEl("div", { className: "container" });
  const row = createEl("div", { style: "display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;" });

  const left = createEl("div");
  left.append(
    createEl("h1", { className: "hero__title", textContent: title || "" }),
    createEl("p", { className: "hero__subtitle", textContent: subtitle || "" })
  );

  const right = createEl("div", { className: "hero__actions" });
  if (primaryCta) {
    const btn = createEl("button", { className: "btn btn--green", type: "button" });
    const plus = createEl("span", { style: "font-weight:900;font-size:18px;line-height:0;" });
    plus.textContent = "+";
    btn.append(plus, createEl("span", { textContent: primaryCta || "" }));
    btn.addEventListener("click", () => onPrimaryCta?.());
    right.append(btn);
  } else {
    right.style.display = "none";
  }

  row.append(left, right);
  wrap.append(row);
  hero.innerHTML = "";
  hero.append(wrap);
}


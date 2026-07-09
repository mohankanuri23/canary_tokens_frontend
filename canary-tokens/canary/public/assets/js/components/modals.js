import { createEl } from "./dom.js";

function CloseIcon() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  const a = document.createElementNS("http://www.w3.org/2000/svg", "path");
  a.setAttribute("d", "M18 6L6 18");
  const b = document.createElementNS("http://www.w3.org/2000/svg", "path");
  b.setAttribute("d", "M6 6l12 12");
  svg.append(a, b);
  return svg;
}

function ensureModalOverlay(id) {
  let overlay = document.getElementById(id);
  if (overlay) return overlay;

  overlay = createEl("div", { className: "modalOverlay", id });
  const modal = createEl("div", { className: "modal", role: "dialog", "aria-modal": "true" });

  const header = createEl("div", { className: "modal__header" });
  const h2 = createEl("h2", { textContent: "Modal" });
  const closeBtn = createEl("button", { className: "iconClose", type: "button", "aria-label": "Close" });
  closeBtn.append(CloseIcon());
  closeBtn.addEventListener("click", () => overlay.classList.remove("modalOverlay--open"));
  header.append(h2, closeBtn);

  const body = createEl("div", { className: "modal__body" });
  const footer = createEl("div", { className: "modal__footer" });

  modal.append(header, body, footer);
  overlay.append(modal);
  document.body.append(overlay);

  return overlay;
}

function setModalContent(overlay, { title, bodyEl, footerEl }) {
  const h2 = overlay.querySelector(".modal__header h2");
  if (h2) h2.textContent = title;
  const body = overlay.querySelector(".modal__body");
  body.innerHTML = "";
  body.append(bodyEl);
  const footer = overlay.querySelector(".modal__footer");
  footer.innerHTML = "";
  footer.append(footerEl);
}

export function initModals({ onCreateToken, onManageTokens } = {}) {
  const createOverlay = ensureModalOverlay("modalCreateToken");
  const manageOverlay = ensureModalOverlay("modalManageTokens");

  const openCreate = () => {
    const body = createEl("div");
    const form = createEl("form", { id: "createTokenForm" });
    form.append(
      createEl("div", { className: "fieldGrid" }, [
        createEl("div", { className: "field" }, [
          createEl("label", { for: "tokenName", textContent: "Token Name" }),
          createEl("input", { id: "tokenName", className: "input", placeholder: "e.g. db-prod-watch", required: "required" })
        ]),
        createEl("div", { className: "field" }, [
          createEl("label", { for: "callbackUrl", textContent: "Callback URL" }),
          createEl("input", { id: "callbackUrl", className: "input", placeholder: "https://example.com/alert", required: "required" })
        ])
      ])
    );
    form.append(
      createEl("div", { className: "fieldGrid" }, [
        createEl("div", { className: "field" }, [
          createEl("label", { for: "secret", textContent: "Secret (optional)" }),
          createEl("input", { id: "secret", className: "input", placeholder: "rotating-key" })
        ]),
        createEl("div", { className: "field" }, [
          createEl("label", { for: "schedule", textContent: "Polling / Schedule" }),
          createEl("input", { id: "schedule", className: "input", placeholder: "Every 5 minutes" })
        ])
      ])
    );
    const hint = createEl("p", { style: "margin:0;color:rgba(232,238,252,.62);", textContent: "Frontend-only demo. Hook your backend later for real token creation." });
    body.append(hint, form);

    const cancel = createEl("button", { className: "btn btn--ghost", type: "button", textContent: "Cancel" });
    cancel.addEventListener("click", () => createOverlay.classList.remove("modalOverlay--open"));
    const submit = createEl("button", { className: "btn btn--green", type: "submit", textContent: "Create Token" });

    const footer = createEl("div");
    footer.append(cancel, submit);

    // Wire submit so it doesn't navigate.
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      onCreateToken?.({ source: "ui", form: new FormData(form) });
      createOverlay.classList.remove("modalOverlay--open");
    });

    setModalContent(createOverlay, { title: "Create New Token", bodyEl: body, footerEl: footer });
    createOverlay.classList.add("modalOverlay--open");
  };

  const openManage = () => {
    const body = createEl("div");
    const list = createEl("div", { style: "display:flex;flex-direction:column;gap:10px;margin-top:2px;" });
    const exampleTokens = [
      { name: "db-prod-watch", status: "Active", tone: "rgba(38,208,124,.18)", border: "rgba(38,208,124,.45)" },
      { name: "web-admin-probe", status: "Active", tone: "rgba(38,208,124,.18)", border: "rgba(38,208,124,.45)" },
      { name: "ftp-credential-sink", status: "Deployed", tone: "rgba(43,123,255,.14)", border: "rgba(43,123,255,.45)" }
    ];
    for (const t of exampleTokens) {
      list.append(
        createEl("div", {
          style: `padding:12px 12px;border-radius:14px;border:1px solid ${t.border};background:${t.tone};display:flex;align-items:center;justify-content:space-between;gap:12px;`
        }, [
          createEl("div", {}, [
            createEl("div", { style: "font-weight:900;color:var(--text);", textContent: t.name }),
            createEl("div", { style: "font-size:12px;color:rgba(232,238,252,.7);margin-top:4px;", textContent: t.status })
          ])
        ])
      );
    }
    body.append(
      createEl("p", { style: "margin:0 0 12px;color:rgba(232,238,252,.62);", textContent: "Frontend-only demo. Replace with API data when your backend is ready." }),
      list
    );

    const close = createEl("button", { className: "btn btn--ghost", type: "button", textContent: "Close" });
    close.addEventListener("click", () => manageOverlay.classList.remove("modalOverlay--open"));
    const footer = createEl("div");
    footer.append(close);

    setModalContent(manageOverlay, { title: "Manage Tokens", bodyEl: body, footerEl: footer });
    manageOverlay.classList.add("modalOverlay--open");
  };

  return { openCreate, openManage };
}


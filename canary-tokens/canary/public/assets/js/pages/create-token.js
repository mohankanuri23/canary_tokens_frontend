import { renderNavbar } from "../components/navbar.js";
import { renderHero } from "../components/hero.js";
import { createEl } from "../components/dom.js";

async function createToken({ name, kind }) {
  const res = await fetch("/api/tokens", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ name, kind })
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.error || `HTTP ${res.status}`);
  return json;
}

function init() {
  renderNavbar({ active: "createToken" });
  renderHero({
    title: "Create New Canary Token",
    subtitle: "Deploy a deception asset to detect unauthorized access",
    primaryCta: null
  });

  const grid = document.getElementById("tokenTypeGrid");
  const detailsForm = document.getElementById("tokenDetailsForm");
  const status = document.getElementById("createTokenStatus");
  const selectedPill = document.getElementById("selectedTokenPill");

  const tokenTypes = [
    {
      id: "document",
      title: "Document Token",
      desc: "Embed in Word, PDF, or Excel files",
      icon: "doc",
      accent: "rgba(43,123,255,.55)"
    },
    {
      id: "web",
      title: "Web Token",
      desc: "DNS records, URLs, or web bugs",
      icon: "globe",
      accent: "rgba(38,208,124,.55)"
    },
    {
      id: "database",
      title: "Database Token",
      desc: "SQL queries or connection strings",
      icon: "db",
      accent: "rgba(155,123,255,.55)"
    },
    {
      id: "infrastructure",
      title: "Infrastructure Token",
      desc: "Cloud instances, API keys, config files",
      icon: "server",
      accent: "rgba(255,77,77,.50)"
    },
    {
      id: "email",
      title: "Email Token",
      desc: "Email address honeypot",
      icon: "mail",
      accent: "rgba(255,204,51,.55)"
    },
    {
      id: "code",
      title: "Code Token",
      desc: "Embedded in source code repositories",
      icon: "code",
      accent: "rgba(43,123,255,.50)"
    }
  ];

  function iconSvg(kind) {
    const stroke = "currentColor";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", stroke);
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");

    const path = (d) => {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", d);
      svg.append(p);
      return p;
    };
    const circle = () => {
      const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      c.setAttribute("cx", "12");
      c.setAttribute("cy", "12");
      c.setAttribute("r", "10");
      svg.append(c);
      return c;
    };

    if (kind === "doc") {
      path("M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z");
      path("M14 2v6h6");
      path("M16 13H8");
      path("M16 17H8");
    } else if (kind === "globe") {
      circle();
      path("M2 12h20");
      path("M12 2a15.3 15.3 0 0 1 0 20");
      path("M12 2a15.3 15.3 0 0 0 0 20");
    } else if (kind === "db") {
      path("M12 2c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3z");
      path("M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5");
      path("M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6");
    } else if (kind === "server") {
      path("M4 4h16v6H4z");
      path("M4 14h16v6H4z");
      path("M7 7h.01");
      path("M7 17h.01");
    } else if (kind === "mail") {
      path("M4 4h16v16H4z");
      path("M4 6l8 6 8-6");
    } else {
      // code
      path("M16 18l6-6-6-6");
      path("M8 6l-6 6 6 6");
      path("M10 20l4-16");
    }

    return svg;
  }

  let selectedId = tokenTypes[0]?.id;

  detailsForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!status) return;
    const selected = tokenTypes.find((t) => t.id === selectedId);
    const name = document.getElementById("tokenName")?.value?.trim();
    const callbackInput = document.getElementById("callbackUrl");
    if (!name) {
      status.textContent = "Please enter a token name.";
      return;
    }

    status.textContent = "Creating token…";

    try {
      const token = await createToken({ name, kind: selected?.id ?? "web" });
      if (callbackInput) callbackInput.value = token.triggerUrl || "";
      status.textContent = token.triggerUrl
        ? `Token created. Deploy this URL: ${token.triggerUrl}`
        : "Token created.";
    } catch (err) {
      status.textContent = `Failed to create token: ${err?.message || "Unknown error"}`;
    }
  });

  function renderDetails(typeId) {
    const type = tokenTypes.find((t) => t.id === typeId);
    if (!type) return;

    detailsForm.innerHTML = "";

    if (selectedPill) selectedPill.textContent = type.title;

    detailsForm.append(
      createEl("div", { className: "fieldGrid" }, [
        createEl("div", { className: "field" }, [
          createEl("label", { for: "tokenName", textContent: "Token Name" }),
          createEl("input", {
            id: "tokenName",
            className: "input",
            placeholder: "e.g. db-prod-watch",
            required: "required"
          })
        ]),
        createEl("div", { className: "field" }, [
          createEl("label", { for: "callbackUrl", textContent: "Callback URL" }),
          createEl("input", {
            id: "callbackUrl",
            className: "input",
            placeholder: "Will be generated after create",
            readonly: "readonly"
          })
        ])
      ])
    );

    detailsForm.append(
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

    detailsForm.append(
      createEl("div", { className: "modal__footer", style: "padding-left:0;padding-right:0;" }, [
        createEl("button", { className: "btn btn--ghost", type: "button", id: "cancelCreate2" }, [
          createEl("span", { textContent: "Cancel" })
        ]),
        createEl("button", { className: "btn btn--green", type: "submit" }, [
          createEl("span", { textContent: "Create Token" })
        ])
      ])
    );

    const cancel = document.getElementById("cancelCreate2");
    cancel?.addEventListener("click", () => {
      window.location.href = "/";
    });
  }

  function renderTokenTypeCards() {
    grid.innerHTML = "";

    for (const type of tokenTypes) {
      const card = createEl("div", { className: "tokenTypeCard", role: "button", tabindex: "0" });
      if (type.id === selectedId) card.classList.add("tokenTypeCard--selected");

      const iconWrap = createEl("div", {
        className: "tokenTypeIcon",
        style: `color:${type.accent};`
      });
      iconWrap.append(iconSvg(type.icon));

      const top = createEl("div", { className: "tokenTypeTop" });
      top.append(iconWrap);

      const textCol = createEl("div");
      textCol.append(
        createEl("div", { className: "tokenTypeTitle", textContent: type.title }),
        createEl("div", { className: "tokenTypeDesc", textContent: type.desc })
      );
      top.append(textCol);

      card.append(top);

      const setSelected = () => {
        selectedId = type.id;
        // Rerender selection styles.
        renderTokenTypeCards();
        renderDetails(type.id);
      };

      card.addEventListener("click", setSelected);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setSelected();
        }
      });

      grid.append(card);
    }
  }

  renderTokenTypeCards();
  renderDetails(selectedId);
}

init();


(() => {
  "use strict";

  const contentRoot = document.querySelector("[data-integrated-content]") || document.documentElement;
  if (window.mermaid) {
    window.mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "default" });
    window.mermaid.run({ querySelector: ".mermaid" });
  }
  const themeButton = document.getElementById("themeButton");
  const savedTheme = localStorage.getItem("docs-theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (savedTheme === "dark" || (!savedTheme && prefersDark)) contentRoot.dataset.theme = "dark";

  themeButton?.addEventListener("click", () => {
    const next = contentRoot.dataset.theme === "dark" ? "light" : "dark";
    contentRoot.dataset.theme = next;
    localStorage.setItem("docs-theme", next);
  });

  const form = contentRoot.querySelector("[data-search-form]");
  const input = contentRoot.querySelector("#site-search");
  const cards = [...contentRoot.querySelectorAll("[data-search-card]")];
  const categories = [...contentRoot.querySelectorAll("[data-category]")];
  const empty = contentRoot.querySelector("[data-search-empty]");
  if (!form || !input || cards.length === 0) return;

  const params = new URLSearchParams(window.location.search);
  input.value = params.get("q") || "";
  const filter = () => {
    const query = input.value.trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const matches = !query || card.textContent.toLowerCase().includes(query);
      card.hidden = !matches;
      if (matches) visible += 1;
    });
    categories.forEach(category => {
      const links = [...category.querySelectorAll("[data-search-card]")];
      category.hidden = Boolean(query) && links.every(link => link.hidden);
    });
    if (empty) empty.hidden = visible !== 0;
  };

  input.addEventListener("input", filter);
  form.addEventListener("submit", event => event.preventDefault());
  filter();
})();

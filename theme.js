(function () {
  "use strict";

  const key = "pva-theme";
  const root = document.documentElement;
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const themeColors = document.querySelectorAll('meta[name="theme-color"]');
  let preference = null;
  let button;
  let icon;

  function readPreference() {
    try {
      const value = localStorage.getItem(key);
      return value === "dark" || value === "light" ? value : null;
    } catch {
      return null;
    }
  }

  function applyTheme() {
    const theme = preference || (systemTheme.matches ? "dark" : "light");
    const dark = theme === "dark";
    root.dataset.theme = theme;
    for (const meta of themeColors) {
      meta.content = dark ? "#111916" : "#f7f4ec";
    }
    if (button) {
      const label = dark ? "Включить светлую тему" : "Включить тёмную тему";
      icon.textContent = dark ? "☀︎" : "☾";
      button.setAttribute("aria-label", label);
      button.title = label;
    }
  }

  preference = readPreference();
  applyTheme();
  systemTheme.addEventListener("change", applyTheme);
  window.addEventListener("storage", function (event) {
    if (event.key === key || event.key === null) {
      preference = readPreference();
      applyTheme();
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    const control = document.querySelector(".foot-theme");
    if (!control) return;

    button = document.createElement("button");
    button.type = "button";
    button.className = "theme-toggle";
    icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    button.append(icon);
    applyTheme();
    control.append(button);

    button.addEventListener("click", function () {
      preference = root.dataset.theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(key, preference);
      } catch {
        // The current page can still switch themes when storage is unavailable.
      }
      applyTheme();
    });
  });
})();

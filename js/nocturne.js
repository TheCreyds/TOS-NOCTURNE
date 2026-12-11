/* NOCTURNE theme controller — safe for Forumactif phpBB3 */
(function () {
  "use strict";

  var KEY = "nocturne-theme";
  var root = document.documentElement;

  function getPreferredTheme() {
    try {
      var saved = window.localStorage.getItem(KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (e) {}
    return "dark";
  }

  function applyTheme(theme) {
    var selected = theme === "light" ? "light" : "dark";
    root.setAttribute("data-nocturne", selected);
    try { window.localStorage.setItem(KEY, selected); } catch (e) {}

    var toggle = document.getElementById("nocturne-theme-toggle");
    if (toggle) {
      toggle.setAttribute("aria-pressed", selected === "light" ? "true" : "false");
      toggle.setAttribute("aria-label", selected === "light" ? "Cambiar a modo oscuro" : "Cambiar a modo claro");
      var label = toggle.querySelector("[data-nocturne-label]");
      if (label) label.textContent = selected === "light" ? "Modo claro" : "Modo oscuro";
    }
  }

  function addToggle() {
    if (document.getElementById("nocturne-theme-toggle")) return;
    var button = document.createElement("button");
    button.type = "button";
    button.id = "nocturne-theme-toggle";
    button.innerHTML = '<span aria-hidden="true">◐</span><span data-nocturne-label>Modo oscuro</span>';
    button.addEventListener("click", function () {
      applyTheme(root.getAttribute("data-nocturne") === "light" ? "dark" : "light");
    });
    document.body.appendChild(button);
    applyTheme(root.getAttribute("data-nocturne") || getPreferredTheme());
  }

  applyTheme(getPreferredTheme());
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addToggle);
  } else {
    addToggle();
  }
})();

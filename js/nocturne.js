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
    addDashboard();
  }


  function addDashboard() {
    var main = document.getElementById("main-content");
    if (!main || document.getElementById("nt-dashboard")) return;
    var forumList = main.querySelector(".forabg");
    if (!forumList) return;

    function esc(text) {
      return String(text || "").replace(/[&<>"]/g, function (c) {
        return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];
      });
    }
    function linkCard(title, href, meta) {
      return '<a class="nt-dash-link" href="' + esc(href) + '"><strong>' + esc(title) + '</strong>' +
        (meta ? '<span>' + esc(meta) + '</span>' : '') + '</a>';
    }

    var forums = Array.from(main.querySelectorAll("a.forumtitle")).filter(function(a){return !/papelera|trash/i.test(a.innerText);}).slice(0, 3).map(function (a) {
      var row = a.closest("li.row");
      var desc = row && row.querySelector(".dterm");
      var meta = desc ? desc.innerText.replace(a.innerText, "").replace(/\s+/g, " ").trim() : "";
      return linkCard(a.innerText.trim(), a.href, meta);
    }).join("");

    var latest = Array.from(main.querySelectorAll("dd.lastpost a")).filter(function(a){return a.href && a.innerText.trim() && /\\/(t|d)\\d+/i.test(a.pathname);}).slice(0, 4);
    var latestHtml = latest.length ? latest.map(function(a) {
      var row = a.closest("li.row");
      var info = row && row.querySelector("dd.lastpost");
      var meta = info ? info.innerText.replace(a.innerText, "").replace(/\s+/g, " ").trim() : "";
      return linkCard(a.innerText.trim(), a.href, meta);
    }).join("") : linkCard("Ver últimos mensajes", "/latest", "Explora la actividad reciente del foro");

    var dateSource = Array.from(main.querySelectorAll("p")).find(function(p){return /Fecha y hora actual|Current time/i.test(p.innerText);});
    var dateText = dateSource ? dateSource.innerText.trim() : "";
    var forumNames = Array.from(main.querySelectorAll("a.forumtitle")).map(function(a){return a.innerText.trim();}).filter(Boolean);
    var staffSeen = {};
    var staff = Array.from(main.querySelectorAll("a[href*='/g']")).filter(function(a) {
      var href = a.href;
      if (!/moderador|administrador|staff/i.test(a.innerText) || staffSeen[href]) return false;
      staffSeen[href] = true;
      return true;
    }).slice(0, 4);
    var staffHtml = staff.length ? staff.map(function(a){return linkCard(a.innerText.trim(),a.href,"Grupo del foro");}).join("") :
      linkCard("Grupos de usuarios", "/groups", "Consulta los grupos y sus integrantes");

    var shortcuts = [
      ["Buscar", "/search"],
      ["Miembros", "/memberlist"],
      ["Grupos", "/groups"],
      ["Calendario", "/calendar"],
      ["Actividad", "/discover"],
      ["FAQ", "/faq"],
      ["Mensajes sin respuesta", "/search?search_id=unanswered"]
    ].map(function(x){return linkCard(x[0],x[1],"");}).join("");

    var rankingLinks = Array.from(main.querySelectorAll("a")).filter(function(a) {
      return /posteadores/i.test(a.innerText);
    }).slice(0, 2).map(function(a){return linkCard(a.innerText.trim(),a.href,"Clasificación actual del foro");}).join("");
    if (!rankingLinks) rankingLinks = linkCard("Lista de miembros", "/memberlist", "Consulta los perfiles del foro");

    var dashboard = document.createElement("section");
    dashboard.id = "nt-dashboard";
    dashboard.setAttribute("aria-label", "Tablero de comunidad");
    dashboard.innerHTML =
      '<div class="nt-dash-intro"><span>NOCTURNE · TOS PRUEBA</span><h2>La historia continúa aquí</h2><p>' +
      (forumNames.length ? esc(forumNames.join(" · ")) : "Una comunidad sobrenatural") + '</p></div>' +
      '<div class="nt-dash-top">' +
        '<section class="nt-dash-panel nt-dash-date"><h3>AHORA</h3><div class="nt-dash-date-value">' + esc(dateText || "TOS PRUEBA") + '</div>' +
          '<a href="/search?search_id=newposts">Ver actividad reciente ↗</a></section>' +
        '<section class="nt-dash-panel nt-dash-forums"><h3>FOROS</h3><div class="nt-dash-items">' + (forums || linkCard("Índice del foro","/","Explora las categorías")) + '</div></section>' +
        '<section class="nt-dash-panel nt-dash-latest"><h3>ÚLTIMOS MENSAJES</h3><div class="nt-dash-items">' + latestHtml + '</div></section>' +
      '</div>' +
      '<div class="nt-dash-bottom">' +
        '<section class="nt-dash-panel nt-dash-shortcuts"><h3>ACCESOS</h3><div class="nt-dash-shortcut-grid">' + shortcuts + '</div></section>' +
        '<section class="nt-dash-panel nt-dash-staff"><h3>COMUNIDAD</h3><div class="nt-dash-items">' + staffHtml + '</div></section>' +
        '<section class="nt-dash-panel nt-dash-ranking"><h3>POSTEADORES</h3><div class="nt-dash-items">' + rankingLinks + '</div></section>' +
      '</div>';
    main.insertBefore(dashboard, forumList);
  }

  function initIndex() {
    addDashboard();
  }

  applyTheme(getPreferredTheme());
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addToggle);
  } else {
    addToggle();
  }
})();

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

    var forums = Array.from(main.querySelectorAll("a.forumtitle"))
      .filter(function(a){return !/papelera|trash/i.test(a.innerText);})
      .slice(0, 3).map(function (a) {
        var row = a.closest("li.row");
        var desc = row && row.querySelector(".dterm");
        var meta = desc ? desc.innerText.replace(a.innerText, "").replace(/\\s+/g, " ").trim() : "";
        return linkCard(a.innerText.trim(), a.href, meta);
      }).join("");

    var dateSource = Array.from(main.querySelectorAll("p")).find(function(p){return /Fecha y hora actual|Current time/i.test(p.innerText);});
    var dateText = dateSource ? dateSource.innerText.trim() : "";
    var forumNames = Array.from(main.querySelectorAll("a.forumtitle")).map(function(a){return a.innerText.trim();}).filter(Boolean);

    var groupNames = ["Administración", "Moderación", "Eventos", "Diseño"];
    var groupLinks = Array.from(main.querySelectorAll("a[href^='/g']"));
    var staffHtml = groupNames.map(function(role) {
      var match = groupLinks.find(function(a) {
        return role === "Moderación" ? /moderador/i.test(a.innerText) : new RegExp(role, "i").test(a.innerText);
      });
      var destination = match ? match.href : "/groups";
      var groupLabel = match ? match.innerText.trim() : "Espacio disponible";
      return '<a class="nt-staff-card' + (match ? '' : ' is-empty') + '" href="' + esc(destination) + '">' +
        '<span class="nt-staff-avatar" aria-hidden="true">' + esc(role.slice(0,1)) + '</span>' +
        '<strong>' + esc(role) + '</strong><small>' + esc(groupLabel) + '</small></a>';
    }).join("");

    var shortcuts = [
      ["Buscar", "/search"], ["Miembros", "/memberlist"], ["Grupos", "/groups"],
      ["Calendario", "/calendar"], ["Actividad", "/discover"], ["FAQ", "/faq"],
      ["Mensajes sin respuesta", "/search?search_id=unanswered"]
    ].map(function(x){return linkCard(x[0],x[1],"");}).join("");

    var rankingHtml = [1,2,3].map(function(rank) {
      return '<a class="nt-poster-card is-empty" href="/memberlist?mode=overall_posters">' +
        '<b>' + rank + '°</b><span class="nt-poster-name">Cargando…</span><small>POSTS</small></a>';
    }).join("");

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
        '<section class="nt-dash-panel nt-dash-latest"><h3>ÚLTIMOS TEMAS</h3><div class="nt-latest-window"><div class="nt-latest-track" aria-live="polite">' +
          linkCard("Cargando temas recientes", "/latest", "Actualizando actividad…") + '</div></div></section>' +
      '</div>' +
      '<div class="nt-dash-bottom">' +
        '<section class="nt-dash-panel nt-dash-shortcuts"><h3>ACCESOS</h3><div class="nt-dash-shortcut-grid">' + shortcuts + '</div></section>' +
        '<section class="nt-dash-panel nt-dash-staff"><h3>STAFF ADMINISTRATIVO</h3><div class="nt-staff-grid">' + staffHtml + '</div></section>' +
        '<section class="nt-dash-panel nt-dash-ranking"><h3>TOP POSTER</h3><div class="nt-poster-grid">' + rankingHtml + '</div></section>' +
      '</div>';
    main.insertBefore(dashboard, forumList);

    function loadLatest() {
      window.fetch("/latest", {credentials:"same-origin"}).then(function(response){return response.text();}).then(function(html) {
        var page = new DOMParser().parseFromString(html, "text/html");
        var rows = Array.from(page.querySelectorAll("#main-content ul.topiclist li.row"));
        var topics = rows.map(function(row) {
          var title = row.querySelector(".topic-title-container a.topictitle");
          if (!title) return "";
          var data = row.querySelector(".span-tab");
          var forum = data && data.querySelector("a[href^='/f']");
          var author = data && data.querySelector("a[href^='/u']");
          var last = row.querySelector("dd.lastpost");
          var date = last ? last.innerText.replace(/Últimos Mensajes/i, "").replace(/\\s+/g, " ").trim() : "";
          var meta = [forum && forum.innerText.trim(), author && author.innerText.trim(), date].filter(Boolean).join(" · ");
          var initials = title.innerText.trim().slice(0,1).toUpperCase();
          return '<a class="nt-topic-card" href="' + esc(title.href) + '">' +
            '<span class="nt-topic-avatar" aria-hidden="true">' + esc(initials) + '</span>' +
            '<span class="nt-topic-info"><strong>' + esc(title.innerText.trim()) + '</strong><small>' + esc(meta) + '</small></span></a>';
        }).filter(Boolean);
        if (!topics.length) topics = ['<a class="nt-topic-card" href="/latest"><span class="nt-topic-avatar" aria-hidden="true">↗</span><span class="nt-topic-info"><strong>Ver todos los temas</strong><small>Consulta la actividad reciente del foro</small></span></a>'];
        var track = dashboard.querySelector(".nt-latest-track");
        var items = topics.slice();
        while (items.length < 4 && topics.length) items = items.concat(topics);
        track.innerHTML = items.concat(items).join("");
        track.classList.toggle("is-static", items.length === 1);
        track.setAttribute("aria-label", topics.length + " temas recientes");
      }).catch(function() {
        var track = dashboard.querySelector(".nt-latest-track");
        track.innerHTML = '<a class="nt-topic-card" href="/latest"><span class="nt-topic-avatar" aria-hidden="true">↗</span><span class="nt-topic-info"><strong>Ver últimos temas</strong><small>Ir a la actividad reciente</small></span></a>';
      });
    }

    function loadPosters() {
      window.fetch("/memberlist?mode=overall_posters", {credentials:"same-origin"}).then(function(response){return response.text();}).then(function(html) {
        var page = new DOMParser().parseFromString(html, "text/html");
        var rows = Array.from(page.querySelectorAll("table.memberlist tr")).filter(function(row){return row.querySelector("a[href^='/u']");}).slice(0,3);
        var cards = [1,2,3].map(function(rank,index) {
          var row = rows[index], profile = row && row.querySelector("a[href^='/u']");
          var cells = row ? Array.from(row.querySelectorAll("td")) : [];
          var img = profile && profile.querySelector("img");
          var count = cells[5] ? cells[5].innerText.trim() : "";
          return '<a class="nt-poster-card' + (profile ? '' : ' is-empty') + '" href="' + esc(profile ? profile.href : "/memberlist?mode=overall_posters") + '">' +
            '<b>' + rank + '°</b>' + (img ? '<img src="' + esc(img.src) + '" alt="">' : '<span class="nt-poster-monogram" aria-hidden="true">' + (profile ? esc(profile.innerText.trim().slice(0,1).toUpperCase()) : '—') + '</span>') +
            '<span class="nt-poster-name">' + esc(profile ? profile.innerText.trim() : "Sin puesto") + '</span>' +
            '<small>' + esc(count ? count + " MENSAJES" : "TOP POSTER") + '</small></a>';
        });
        dashboard.querySelector(".nt-poster-grid").innerHTML = cards.join("");
      }).catch(function(){});
    }
    loadLatest();
    loadPosters();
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

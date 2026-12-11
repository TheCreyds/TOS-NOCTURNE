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
    button.innerHTML = '<svg class="nt-theme-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="nt-theme-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z"/></svg><span data-nocturne-label>Modo oscuro</span>'
    button.addEventListener("click", function () {
      applyTheme(root.getAttribute("data-nocturne") === "light" ? "dark" : "light");
    });
    document.body.appendChild(button);
    applyTheme(root.getAttribute("data-nocturne") || getPreferredTheme());
    addDashboard();
    addCommunityBoard();
    addUserbar();
    addCalendarWidget();
    hideLegacyNavbar();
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

    function decorateForumImages() {
      var covers = [
        "photo-1519501025264-65ba15a82390",
        "photo-1494438639946-1ebd1d20bf85"
      ];
      var rows = Array.from(main.querySelectorAll("ul.topiclist.forums > li.row"));
      rows.forEach(function(row, index) {
        var title = row.querySelector("a.forumtitle");
        var info = row.querySelector(".dterm > div");
        if (!title || !info || row.querySelector(".nt-forum-cover")) return;
        var label = title.innerText.trim();
        var key = label.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        var photo = /busqueda|archivo|baul|biblioteca|registro/.test(key) ? "photo-1494438639946-1ebd1d20bf85" :
          /movil|telefono|celular|los angeles|downtown|ciudad|calle|centro|universidad|university|campus|facultad/.test(key) ? "photo-1519501025264-65ba15a82390" :
          /instagram|fotografia|fotos|busqueda|archivo|baul|biblioteca|registro/.test(key) ? "photo-1494438639946-1ebd1d20bf85" :
          /los angeles|downtown|ciudad|calle|centro/.test(key) ? "photo-1519501025264-65ba15a82390" :
          covers[index % covers.length];
        var cover = document.createElement("a");
        cover.className = "nt-forum-cover";
        cover.href = title.href;
        cover.setAttribute("aria-label", "Explorar " + label);
        cover.innerHTML = '<img loading="lazy" alt="" src="https://images.unsplash.com/' + photo + '?auto=format&fit=crop&w=1000&q=82">' +
          '<span class="nt-forum-cover-label"><small>NOCTURNE · ZONA ' + String(index + 1).padStart(2, "0") + '</small><strong>' + esc(label) + '</strong></span>';
        var coverImage = cover.querySelector("img");
        coverImage.addEventListener("error", function() {
          cover.classList.add("is-fallback");
          coverImage.remove();
        });
        info.parentNode.insertBefore(cover, info);
        row.classList.add("nt-has-forum-cover");
      });
    }
    decorateForumImages();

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
          var count = cells[5] ? cells[5].innerText.trim() : "";
          return '<a class="nt-poster-card' + (profile ? '' : ' is-empty') + '" href="' + esc(profile ? profile.href : "/memberlist?mode=overall_posters") + '">' +
            '<b>' + rank + '°</b><span class="nt-poster-figure">' + rank + '</span>' +
            '<span class="nt-poster-name">' + esc(profile ? profile.innerText.trim() : "Sin puesto") + '</span>' +
            '<small>' + esc(count ? count + " MENSAJES" : "TOP POSTER") + '</small></a>';
        });
        dashboard.querySelector(".nt-poster-grid").innerHTML = cards.join("");
      }).catch(function(){});
    }
    loadLatest();
    loadPosters();
  }

  function hideLegacyNavbar() {
    var legacy = document.querySelector("#page-header .navbar");
    if (legacy) legacy.classList.add("nt-legacy-navbar");
  }

  function addCalendarWidget() {
    var main = document.getElementById("main-content"), before = main && main.querySelector(".forabg");
    if (!main || !before || document.getElementById("nt-calendar")) return;
    var storageKey = "nocturne-calendar-events-v1", today = new Date(), shown = new Date(today.getFullYear(),today.getMonth(),1), selected = new Date(today.getFullYear(),today.getMonth(),today.getDate());
    var box = document.createElement("section"); box.id="nt-calendar"; box.setAttribute("aria-label","Calendario editable de la comunidad");
    box.innerHTML='<header><div><span>AGENDA DE LA COMUNIDAD</span><h2>Calendario</h2></div><a href="/calendar">Calendario del foro ↗</a></header><div class="nt-cal-layout"><section class="nt-cal-month"><div class="nt-cal-controls"><button type="button" data-step="-1">‹</button><strong></strong><button type="button" data-step="1">›</button></div><div class="nt-cal-grid nt-cal-weekdays"><span>Lun</span><span>Mar</span><span>Mié</span><span>Jue</span><span>Vie</span><span>Sáb</span><span>Dom</span></div><div class="nt-cal-grid nt-cal-days"></div></section><section class="nt-cal-editor"><h3></h3><div class="nt-cal-events"></div><form><label>Evento<input name="title" maxlength="80" required></label><label>Fecha<input name="date" type="date" required></label><label>Nota<textarea name="note" maxlength="240" rows="2"></textarea></label><button type="submit">Añadir evento</button><p>Los cambios se guardan en este navegador.</p></form></section></div>';
    main.insertBefore(box,before);
    var days=box.querySelector(".nt-cal-days"), label=box.querySelector(".nt-cal-controls strong"), form=box.querySelector("form"), list=box.querySelector(".nt-cal-events");
    function key(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
    function read(){try{return JSON.parse(localStorage.getItem(storageKey)||"[]");}catch(e){return [];}}
    function save(a){try{localStorage.setItem(storageKey,JSON.stringify(a));}catch(e){}}
    function esc(s){return String(s||"").replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];});}
    function drawEvents(){var all=read().filter(function(e){return e.date===key(selected);}); list.innerHTML=all.length?all.map(function(e){return '<article data-id="'+esc(e.id)+'"><strong>'+esc(e.title)+'</strong>'+(e.note?'<p>'+esc(e.note)+'</p>':'')+'<button type="button" data-edit>Editar</button><button type="button" data-remove>×</button></article>';}).join(""):'<p class="nt-cal-empty">No hay eventos para esta fecha.</p>'; list.querySelectorAll("[data-edit]").forEach(function(b){b.onclick=function(){var e=all.find(function(x){return x.id===b.parentNode.dataset.id;});form.elements.title.value=e.title;form.elements.note.value=e.note||"";form.dataset.edit=e.id;form.querySelector("[type=submit]").textContent="Guardar cambios";};}); list.querySelectorAll("[data-remove]").forEach(function(b){b.onclick=function(){var id=b.parentNode.dataset.id;save(read().filter(function(e){return e.id!==id;}));render();};});}
    function render(){label.textContent=shown.toLocaleDateString("es-ES",{month:"long",year:"numeric"});days.innerHTML="";var first=new Date(shown.getFullYear(),shown.getMonth(),1),start=(first.getDay()+6)%7,total=new Date(shown.getFullYear(),shown.getMonth()+1,0).getDate(),events=read();for(var i=0;i<start;i++){var blank=document.createElement("span");blank.className="is-blank";days.appendChild(blank);}for(var d=1;d<=total;d++){var dt=new Date(shown.getFullYear(),shown.getMonth(),d),k=key(dt),cell=document.createElement("button");cell.type="button";cell.textContent=d;cell.dataset.date=k;if(k===key(selected))cell.classList.add("is-selected");if(k===key(today))cell.classList.add("is-today");if(events.some(function(e){return e.date===k;}))cell.classList.add("has-event");cell.onclick=function(){selected=new Date(this.dataset.date+"T12:00:00");render();};days.appendChild(cell);}box.querySelector(".nt-cal-editor h3").textContent=selected.toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"});form.elements.date.value=key(selected);drawEvents();}
    box.querySelectorAll("[data-step]").forEach(function(b){b.onclick=function(){shown.setMonth(shown.getMonth()+Number(b.dataset.step));render();};});
    form.onsubmit=function(ev){ev.preventDefault();var id=form.dataset.edit,all=read(),item={id:id||String(Date.now()),title:form.elements.title.value.trim(),date:form.elements.date.value,note:form.elements.note.value.trim()};if(!item.title)return;save(id?all.map(function(e){return e.id===id?item:e;}):all.concat(item));form.reset();delete form.dataset.edit;form.querySelector("[type=submit]").textContent="Añadir evento";selected=new Date(item.date+"T12:00:00");shown=new Date(selected.getFullYear(),selected.getMonth(),1);render();};
    render();
  }
  function addUserbar() {
    if (document.getElementById("nt-userbar")) return;
    function esc(value) {
      return String(value || "").replace(/[&<>"]/g, function (c) {
        return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];
      });
    }
    var toolbar = document.getElementById("fa_toolbar");
    var welcome = document.getElementById("fa_welcome");
    var name = welcome ? welcome.innerText.replace(/Bienvenido\/?a\s*/i, "").trim() : "";
    var profileMenu = document.getElementById("fa_usermenu");
    var avatarSource = profileMenu && profileMenu.querySelector("img");
    var profileRank = profileMenu && profileMenu.querySelector("#fa_ranktitle");
    if (!name && profileRank) name = profileRank.title || profileRank.innerText || "";
    if (!name && avatarSource) name = avatarSource.alt || "";
    if (!name || name.toLowerCase() === "avatar") name = "Cuenta";
    var avatar = avatarSource && avatarSource.src && !/pp-blank-thumb/i.test(avatarSource.src) ? avatarSource.src : "";
    var notifications = document.getElementById("fa_notifications");
    var notifyText = notifications ? notifications.innerText.replace(/\s+/g, " ").trim() : "NOTIFICACIONES";
    var notifyCount = (notifyText.match(/\(?\d+\)?/) || [""])[0];
    var logout = document.getElementById("logout");
    var icon = {
      home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-7h6v7"/></svg>',
      people: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2"/></svg>',
      forum: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1"/><path d="M7 8h10M7 12h10M7 16h6"/></svg>',
      settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.4-2.4 1.4-1.1A8 8 0 0 1 7.4 13l-1.7-.8.9-2.6 1.8.2a8 8 0 0 1 1.3-1.3l-.2-1.8 2.6-.9.8 1.7a8 8 0 0 1 1.8 0l.8-1.7 2.6.9-.2 1.8a8 8 0 0 1 1.3 1.3l1.8-.2.9 2.6-1.7.8a8 8 0 0 1-.7 2z"/></svg>',
      activity: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3v18h18M7 14l4-4 3 3 6-7"/></svg>',
      exit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17l5-5-5-5M15 12H3M21 3v18h-8"/></svg>',
      bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>',
      calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/></svg>'
    };
    function navLink(href, label, svg) {
      return '<a class="nt-userbar-icon" href="' + esc(href) + '" title="' + esc(label) + '" aria-label="' + esc(label) + '">' + svg + '</a>';
    }
    var accountMarkup = '<div id="szSw"><button id="szSwBtn" type="button" title="Multicuentas" data-role="toggle" aria-label="Abrir multicuentas">⇄</button><div id="szSwPanel"><div id="szSwHead"><b>Multicuentas</b><div class="actions"><button type="button" data-act="saveCurrent" title="Guardar cuenta">＋</button><button type="button" data-act="deleteCurrent" title="Borrar cuenta">⌫</button><button type="button" data-act="close" title="Cerrar">×</button></div></div><div id="szSwBody"><ul id="szSwList"></ul></div></div></div>';
    var node = document.createElement("section");
    node.id = "nt-userbar";
    node.setAttribute("aria-label", "Barra de usuario");
    node.innerHTML =
      '<div class="nt-userbar-profile">' + accountMarkup +
        (avatar ? '<img class="nt-userbar-avatar" src="' + esc(avatar) + '" alt="">' : '<span class="nt-userbar-avatar nt-userbar-initial">' + esc(name.slice(0,1).toUpperCase()) + '</span>') +
        '<a class="nt-userbar-name" href="/profile?mode=editprofile">' + esc(name) + '</a></div>' +
      '<nav class="nt-userbar-nav" aria-label="Accesos del usuario">' +
        navLink("/", "Inicio", icon.home) +
        navLink("/memberlist", "Miembros", icon.people) +
        navLink("/privmsg?folder=inbox", "Mensajes", icon.forum) +
        navLink("/profile?mode=editprofile&page_profil=preferences", "Preferencias", icon.settings) +
        navLink("/search?search_id=newposts", "Actividad reciente", icon.activity) +
        navLink("/calendar", "Calendario", icon.calendar) +
        (logout ? navLink(logout.href, "Desconectarse", icon.exit) : navLink("/login?connexion", "Conectarse", icon.exit)) +
      '</nav><div class="nt-userbar-notice"><a class="nt-userbar-notifications" href="/profile?mode=editprofile&page_profil=notifications">' + icon.bell +
        '<span>' + esc(notifyText.replace(/\(?\d+\)?/, "").trim() || "NOTIFICACIONES") + '</span>' +
        (notifyCount ? '<b>' + esc(notifyCount.replace(/[()]/g, "")) + '</b>' : '') + '</a></div>';
    if (toolbar && toolbar.parentNode) toolbar.parentNode.insertBefore(node, toolbar.nextSibling);
    else document.body.insertBefore(node, document.body.firstChild);

    var nativeNotifications = document.getElementById("fa_notifications");
    var noticeBox = node.querySelector(".nt-userbar-notice");
    var userNotice = noticeBox && noticeBox.querySelector(".nt-userbar-notifications");
    if (nativeNotifications && userNotice) {
      userNotice.addEventListener("click", function(event) {
        event.preventDefault();
        nativeNotifications.click();
      });
      var noticeObserver = new MutationObserver(function() {
        var raw = nativeNotifications.innerText.replace(/\\s+/g, " ").trim();
        var number = (raw.match(/\\(?\\d+\\)?/) || [""])[0].replace(/[()]/g, "");
        var badge = userNotice.querySelector("b");
        if (number && !badge) { badge = document.createElement("b"); userNotice.appendChild(badge); }
        if (badge) { badge.textContent = number; badge.hidden = !number; }
      });
      noticeObserver.observe(nativeNotifications, {subtree:true, childList:true, characterData:true});
    }

    function syncIdentity() {
      var currentWelcome = document.getElementById("fa_welcome");
      var currentName = currentWelcome ? currentWelcome.textContent.replace(/Bienvenido\/?a\s*/i, "").trim() : "";
      var currentMenu = document.getElementById("fa_usermenu");
      var currentRank = currentMenu && currentMenu.querySelector("#fa_ranktitle");
      if ((!currentName || currentName.toLowerCase() === "avatar") && currentRank) currentName = currentRank.title || currentRank.innerText || "";
      if (!currentName || currentName.toLowerCase() === "avatar") return false;
      var label = document.querySelector("#nt-userbar .nt-userbar-name");
      if (label) label.textContent = currentName;
      var initial = document.querySelector("#nt-userbar .nt-userbar-initial");
      if (initial) initial.textContent = currentName.slice(0,1).toUpperCase();
      var communityName = document.querySelector("#nt-community-board .nt-community-welcome strong");
      if (communityName) communityName.textContent = currentName;
      var sessionName = document.querySelector("#nt-community-board .nt-community-session strong");
      if (sessionName) sessionName.textContent = currentName;
      var menuAvatar = currentMenu && currentMenu.querySelector("img");
      if (menuAvatar && (!menuAvatar.alt || menuAvatar.alt.toLowerCase() === "avatar")) menuAvatar.alt = currentName;
      return true;
    }
    syncIdentity();
    var toolbarObserver = new MutationObserver(function () {
      if (syncIdentity()) toolbarObserver.disconnect();
    });
    var watchedToolbar = document.getElementById("fa_toolbar") || document.body;
    toolbarObserver.observe(watchedToolbar, {subtree:true, childList:true, characterData:true});
    window.setTimeout(syncIdentity, 600);
    window.setTimeout(syncIdentity, 1800);
    if (!document.querySelector('script[data-nt-multiswitch]')) {
      var script = document.createElement("script");
      script.dataset.ntMultiswitch = "true";
      script.src = "https://cdn.jsdelivr.net/gh/SkinZ-Mis/FA@main/MultiSwitch.js";
      document.body.appendChild(script);
    }
  }

  function addCommunityBoard() {
    var main = document.getElementById("main-content");
    var legend = document.getElementById("picture_legend");
    if (!main || !legend || document.getElementById("nt-community-board")) return;

    function esc(value) {
      return String(value || "").replace(/[&<>"]/g, function (c) {
        return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];
      });
    }
    var headings = Array.from(main.querySelectorAll(".h3"));
    var onlineHeading = headings.find(function (el) { return /QUIÉN ESTÁ EN LÍNEA|QUIEN ESTÁ EN LÍNEA/i.test(el.innerText); });
    var onlineIcon = document.getElementById("i_whosonline");
    var onlineText = onlineIcon && onlineIcon.nextElementSibling && onlineIcon.nextElementSibling.tagName === "P" ? onlineIcon.nextElementSibling : null;
    var onlineNames = onlineText ? Array.from(onlineText.querySelectorAll("a[href^='/u']")).map(function (a) {
      return '<a href="' + esc(a.href) + '">' + esc(a.innerText.trim()) + '</a>';
    }) : [];
    var memberText = onlineText ? onlineText.innerText : "";
    var registered = memberText.split(/Usuarios registrados\s*:/i)[1] || "";
    registered = registered.split(/Ningún miembro|Leyenda/i)[0].trim();
    var latest = onlineNames.length ? onlineNames.slice(0, 12).join(", ") : esc(registered || "Ninguno");
    var statLines = Array.from(main.querySelectorAll("p.page-bottom"));
    var messages = (statLines[0] && statLines[0].querySelector("strong") || {}).innerText || "0";
    var members = (statLines[1] && statLines[1].querySelector("strong") || {}).innerText || "0";
    var lastMember = statLines[2] ? statLines[2].innerHTML.replace(/^.*?es\s*/i, "") : "";
    var user = (document.querySelector("#fa_welcome, #fa_toolbar, #fa_right .right") || {}).innerText || "";
    user = user.replace(/Bienvenido\/?a\s*/i, "").trim().split(/\s+/)[0] || "Bienvenido/a";
    var logout = document.querySelector("#logout");
    var login = document.querySelector("#form_login");
    var authHtml = login ? '<div class="nt-community-login">' + login.outerHTML + '</div>' :
      '<div class="nt-community-login nt-community-session"><span>Sesión iniciada como <strong>' + esc(user) + '</strong></span><a href="/profile?mode=editprofile">Mi perfil</a>' +
      (logout ? '<a href="' + esc(logout.href) + '">Desconectarse</a>' : '') + '</div>';

    var panel = document.createElement("section");
    panel.id = "nt-community-board";
    panel.setAttribute("aria-label", "Comunidad y razas");
    panel.innerHTML =
      '<div class="nt-community-stats"><div class="nt-community-welcome"><span class="nt-community-mark" aria-hidden="true">♜</span><div><strong>' + esc(user) + '</strong><small>¡Bienvenido/a al foro!</small></div></div>' +
      '<div class="nt-community-count"><strong>' + esc(members) + '</strong><small>MIEMBROS</small></div><div class="nt-community-count"><strong>' + esc(messages) + '</strong><small>MENSAJES</small></div>' +
      '<div class="nt-community-latest"><h3>ÚLTIMOS CONECTADOS</h3><p>' + latest + '</p></div></div>' +
      '<section class="nt-races" aria-label="Razas"><h2><span>RAZAS</span></h2><div class="nt-race-grid">' +
      [
        ["Vampiros","vampiros","jC1ZyK1","⌁"],["Licántropos","licantropos","7pY6xg8","☾"],["Híbridos","hibridos","ssitnnp","☽"],["Brujos","brujos","U48S0r6","✧"],
        ["Cazadores","cazadores","ATYpNGs","⌖"],["Humanos","humanos","U2Ym0ZB","☼"],["Ángeles","angeles","rZmEgEi","♆"],["Caídos","caidos","nUJ197H","♜"]
      ].map(function (race) {
        var found = Array.from(main.querySelectorAll("a[href^='/g']")).find(function (a) { return new RegExp(race[1], "i").test(a.href + " " + a.innerText); });
        var href = found ? found.href : "/groups";
        var iconHtml = (race[1] === "licantropos" || race[1] === "brujos") ?
          '<b class="nt-race-fallback-icon" aria-hidden="true">' + esc(race[3]) + '</span>' :
          '<img loading="lazy" src="https://2img.net/i.imgur.com/' + race[2] + '.png" alt="">';
        return '<a class="nt-race nt-race-' + race[1] + '" data-symbol="' + esc(race[3]) + '" href="' + esc(href) + '">' + iconHtml + '<span>' + esc(race[0]) + '</span><i aria-hidden="true"></i></a>';
      }).join("") + '</div></section>' + authHtml;
    Array.from(panel.querySelectorAll(".nt-race img")).forEach(function (image) {
      function showFallback() {
        var tile = image.closest(".nt-race");
        if (!tile || tile.querySelector(".nt-race-fallback-icon")) return;
        var icon = document.createElement("b");
        icon.className = "nt-race-fallback-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = tile.getAttribute("data-symbol") || "✦";
        image.replaceWith(icon);
      }
      image.addEventListener("error", showFallback);
      if (image.complete && !image.naturalWidth) showFallback();
    });
    legend.parentNode.insertBefore(panel, legend);

    if (onlineHeading) onlineHeading.classList.add("nt-native-hidden");
    if (onlineIcon) onlineIcon.classList.add("nt-native-hidden");
    if (onlineText) onlineText.classList.add("nt-native-hidden");
    headings.filter(function (el) { return /ESTADÍSTICAS/i.test(el.innerText); }).forEach(function (el) { el.classList.add("nt-native-hidden"); });
    statLines.forEach(function (el) { el.classList.add("nt-native-hidden"); });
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

/* NOCTURNE notification panel for the Forumactif userbar. */
(function () {
  "use strict";
  function connectNotifications() {
    var bar = document.getElementById("nt-userbar");
    var button = bar && bar.querySelector(".nt-userbar-notifications");
    var nativeButton = document.getElementById("fa_notifications");
    var menu = document.getElementById("notif_list");
    if (!button || !menu) return;
    menu.style.setProperty("position", "fixed", "important");
    menu.style.setProperty("z-index", "10060", "important");
    menu.style.setProperty("top", "140px", "important");
    menu.style.setProperty("right", "0", "important");
    menu.style.setProperty("left", "auto", "important");
    menu.style.setProperty("width", "min(430px, 94vw)", "important");
    menu.style.setProperty("max-height", "70vh", "important");
    menu.style.setProperty("overflow", "auto", "important");
    menu.style.setProperty("margin", "0", "important");
    menu.style.setProperty("padding", "12px", "important");
    menu.style.setProperty("border", "1px solid #54313e", "important");
    menu.style.setProperty("border-top", "3px solid #a65a73", "important");
    menu.style.setProperty("background", "#111013", "important");
    menu.style.setProperty("color", "#eee8eb", "important");
    if (!menu.querySelector(".nt-notification-empty") && menu.children.length <= 1) {
      var empty = document.createElement("li");
      empty.className = "nt-notification-empty";
      empty.textContent = "No tienes notificaciones recientes.";
      empty.style.cssText = "padding:14px 10px;color:#a89aa1;font:12px Arial,sans-serif;border-bottom:1px solid #332831";
      menu.insertBefore(empty, menu.firstChild);
    }
    if (!button.dataset.nativeNotificationBridge) {
      button.dataset.nativeNotificationBridge = "true";
      button.setAttribute("aria-expanded", "false");
      button.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        var opening = menu.style.display !== "block";
        menu.style.setProperty("display", opening ? "block" : "none", "important");
        button.setAttribute("aria-expanded", opening ? "true" : "false");
        if (nativeButton) nativeButton.setAttribute("aria-expanded", opening ? "true" : "false");
      });
      document.addEventListener("click", function (event) {
        if (!menu.contains(event.target) && !button.contains(event.target)) {
          menu.style.setProperty("display", "none", "important");
          button.setAttribute("aria-expanded", "false");
        }
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          menu.style.setProperty("display", "none", "important");
          button.setAttribute("aria-expanded", "false");
        }
      });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", connectNotifications);
  else connectNotifications();
  window.setTimeout(connectNotifications, 500);
  window.setTimeout(connectNotifications, 1800);
})();

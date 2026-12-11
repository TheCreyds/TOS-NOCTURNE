/* Bridge the NOCTURNE userbar button to Forumactif's native notification menu. */
(function () {
  "use strict";
  function connectNotifications() {
    var bar = document.getElementById("nt-userbar");
    var button = bar && bar.querySelector(".nt-userbar-notifications");
    var nativeButton = document.getElementById("fa_notifications");
    if (button && nativeButton && !button.dataset.nativeNotificationBridge) {
      button.dataset.nativeNotificationBridge = "true";
      button.addEventListener("click", function (event) {
        event.preventDefault();
        nativeButton.click();
      });
    }
    var menu = document.getElementById("notif_list");
    if (menu && !menu.dataset.nocturnePositioned) {
      menu.dataset.nocturnePositioned = "true";
      menu.style.setProperty("position", "fixed", "important");
      menu.style.setProperty("z-index", "10060", "important");
      menu.style.setProperty("top", "140px", "important");
      menu.style.setProperty("right", "0", "important");
      menu.style.setProperty("left", "auto", "important");
      menu.style.setProperty("width", "min(430px, 94vw)", "important");
      menu.style.setProperty("max-height", "70vh", "important");
      menu.style.setProperty("overflow", "auto", "important");
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", connectNotifications);
  else connectNotifications();
  window.setTimeout(connectNotifications, 500);
  window.setTimeout(connectNotifications, 1800);
})();

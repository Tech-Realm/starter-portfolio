// Runs before first paint: applies a saved theme and marks the page as scripted.
// Kept tiny and separate so the Content-Security-Policy needs no inline script.
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  try {
    var saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);
  } catch (e) {}
  // Safety net for cross-page view transitions: never let one hold the new page for more than a second.
  window.addEventListener("pagereveal", function (e) {
    if (e.viewTransition) setTimeout(function () { e.viewTransition.skipTransition(); }, 1000);
  });
})();

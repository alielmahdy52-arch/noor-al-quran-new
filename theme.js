(function () {
  const choix = localStorage.getItem("noorTheme") || "sombre";

  function appliquerTheme() {
    let theme = choix;

    if (theme === "auto") {
      theme = window.matchMedia("(prefers-color-scheme: light)").matches
        ? "clair" : "sombre";
    }

    document.documentElement.setAttribute("data-theme", theme);
  }

  appliquerTheme();

  if (choix === "auto") {
    const preference = window.matchMedia("(prefers-color-scheme: light)");
    if (preference.addEventListener) {
      preference.addEventListener("change", appliquerTheme);
    } else if (preference.addListener) {
      preference.addListener(appliquerTheme);
    }
  }
})();

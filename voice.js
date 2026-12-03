// Keep links into the previous homepage working after the redesign.
const legacySections = new Map([
  ["#hero", "#top"],
  ["#voice-engine", "#platform"],
  ["#about", "about.html"],
  ["#faqs", "faqs.html"],
  ["#vision", "about.html#vision"],
  ["#founders", "about.html#leadership"],
  ["#leadership", "about.html#leadership"],
  ...["divisions", "testimonials", "gallery", "download", "get-access", "demo", "instructor"]
    .map((section) => ["#" + section, "legacy.html#" + section]),
]);

function redirectLegacySection() {
  const destination = legacySections.get(location.hash);
  const onHomepage = location.pathname.endsWith("/") || location.pathname.endsWith("/index.html");
  if (onHomepage && destination) location.replace(destination);
}

redirectLegacySection();
window.addEventListener("hashchange", redirectLegacySection);

const navigation = document.querySelector("#site-nav");
const menuToggle = document.querySelector(".menu-toggle");
const mobileLayout = window.matchMedia("(max-width: 860px)");

function setMenuExpanded(expanded, restoreFocus = false) {
  menuToggle.setAttribute("aria-expanded", String(expanded));
  navigation.hidden = mobileLayout.matches && !expanded;
  if (restoreFocus) menuToggle.focus();
}

function updateMenuLayout() {
  menuToggle.hidden = !mobileLayout.matches;
  setMenuExpanded(false);
}

menuToggle.addEventListener("click", () => {
  setMenuExpanded(menuToggle.getAttribute("aria-expanded") === "false");
});
navigation.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (mobileLayout.matches && link) {
    if (link.href.split("#")[0] === location.href.split("#")[0] && link.hash) {
      const section = document.getElementById(link.hash.slice(1));
      section?.setAttribute("tabindex", "-1");
      section?.focus({ preventScroll: true });
    }
    setMenuExpanded(false);
  }
});
document.querySelector(".site-header").addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuExpanded(false, true);
  }
});
mobileLayout.addEventListener("change", updateMenuLayout);
updateMenuLayout();

const sculpture = document.querySelector(".hero-art");
if (sculpture) {
  const control = sculpture.querySelector(".sculpture-control");
  sculpture.dataset.motion = "playing";
  control.hidden = false;

  control.addEventListener("click", () => {
    const paused = sculpture.dataset.motion === "playing";
    sculpture.dataset.motion = paused ? "paused" : "playing";
    const label = paused ? "Play sculpture animation" : "Pause sculpture animation";
    control.setAttribute("aria-label", label);
    control.title = label;
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      sculpture.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    observer.observe(sculpture);
  }
}

const exampleCard = document.querySelector(".example-card");

if (exampleCard) {
  const scenarioControls = exampleCard.querySelector(".example-controls");
  const scenarioButtons = [...scenarioControls.querySelectorAll("button")];

  function showScenario(selected) {
    for (const button of scenarioButtons) {
      const active = button === selected;
      button.setAttribute("aria-pressed", String(active));
      document.getElementById(button.getAttribute("aria-controls")).hidden = !active;
    }
  }

  for (const button of scenarioButtons) {
    button.addEventListener("click", () => showScenario(button));
  }
  showScenario(scenarioButtons[0]);
  exampleCard.classList.add("example-interactive");
  scenarioControls.hidden = false;
}

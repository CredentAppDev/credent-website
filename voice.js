// Keep links into the previous homepage working after the redesign.
const legacySections = new Map([
  ["#hero", "#top"],
  ["#voice-engine", "#platform"],
  ["#about", "about.html"],
  ["#vision", "about.html#vision"],
  ["#founders", "about.html#leadership"],
  ["#leadership", "about.html#leadership"],
  ...["divisions", "services", "testimonials", "gallery", "download", "get-access", "demo", "instructor"]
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

const canvas = document.querySelector(".signal-canvas");
const context = canvas?.getContext("2d");

if (context) {
  const { width, height } = canvas;
  const middle = height / 2;
  canvas.width = width * 2;
  canvas.height = height * 2;
  context.scale(2, 2);

  const colors = context.createLinearGradient(20, 0, width - 20, 0);
  colors.addColorStop(0, "#7e81f0");
  colors.addColorStop(.37, "#c49bff");
  colors.addColorStop(.65, "#adaefa");
  colors.addColorStop(1, "#8af9e7");
  context.strokeStyle = colors;
  context.lineWidth = 2.4;
  context.lineCap = "round";
  context.shadowColor = "#a5abff";
  context.shadowBlur = 9;

  const bars = 84;
  for (let index = 0; index < bars; index += 1) {
    const position = index / (bars - 1);
    const x = 24 + position * (width - 48);
    const envelope = .18 + .82 * Math.sin(Math.PI * position) ** .78;
    const rhythm = Math.abs(Math.sin(index * .24) * Math.cos(index * .187 + 1.3));
    const detail = .46 + .54 * Math.abs(Math.sin(index * 1.81));
    const amplitude = 3 + 92 * envelope * (rhythm * detail + .09);
    context.globalAlpha = .52 + .48 * envelope;
    context.beginPath();
    context.moveTo(x, middle - amplitude);
    context.lineTo(x, middle + amplitude);
    context.stroke();
  }
}

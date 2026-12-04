"use strict";

// These fictional conditions are deliberately fixed; they are not weather forecasts.
const locations = [
  {
    id: "baker", name: "Mount Baker", subtitle: "North Cascades · Example spot", x: 25, y: 27,
    conditions: {
      hiking: { score: 8.4, label: "A promising trail day", factors: ["Mild 61°F temperatures make for comfortable moving.", "Light west wind at 5 mph and partly cloudy skies.", "Dry conditions are expected in this example."] },
      climbing: { score: 7.2, label: "Mostly favorable", factors: ["Partly cloudy skies help keep exposed rock cooler.", "West wind at 5 mph is relatively light.", "Dry conditions offer a reasonable example for climbing."] },
      cycling: { score: 8.3, label: "A promising ride", factors: ["A mild 61°F and partly cloudy skies make for a comfortable ride.", "Light west wind at 5 mph has a modest effect, depending on your route.", "Dry conditions are expected in this example."] },
      golf: { score: 6.4, label: "A fair day to play", factors: ["A mild 61°F and partial cloud cover keep things comfortable.", "West wind at 5 mph may slightly affect shots.", "No rain is included in this example."] },
      skiing: { score: 0, label: "Out of season", factors: ["This example represents summer conditions with no ski season.", "Temperatures are too warm for reliable snow.", "Check resort information for actual opening dates."] }
    }
  },
  {
    id: "stevens", name: "Stevens Pass", subtitle: "Central Cascades · Example spot", x: 56, y: 33,
    conditions: {
      hiking: { score: 7.1, label: "A solid option", factors: ["Comfortable 58°F temperatures for a hike.", "Cloudy skies and a 15% chance of light rain.", "Southwest winds at 8 mph may feel breezy on ridges."] },
      climbing: { score: 5.3, label: "A mixed bag", factors: ["Cloud cover keeps the temperature around 58°F.", "A 15% chance of light rain could affect rock conditions.", "Southwest winds at 8 mph may be noticeable on exposed routes."] },
      cycling: { score: 6.8, label: "A decent day to ride", factors: ["Cloudy skies and 58°F temperatures make for a cool ride.", "Southwest wind at 8 mph could be a headwind or crosswind, depending on your route.", "A 15% chance of light rain could leave surfaces damp."] },
      golf: { score: 5.6, label: "A mixed bag", factors: ["Cloudy skies and a cool 58°F in this example.", "Southwest wind at 8 mph could affect play.", "A 15% chance of light rain means conditions may change."] },
      skiing: { score: 0, label: "Out of season", factors: ["This example represents summer conditions with no ski season.", "Warm temperatures make snow unlikely.", "Check resort information for actual opening dates."] }
    }
  },
  {
    id: "snoqualmie", name: "Snoqualmie Pass", subtitle: "Central Cascades · Example spot", x: 41, y: 62,
    conditions: {
      hiking: { score: 5.8, label: "Keep an eye on clouds", factors: ["A cool 54°F makes for comfortable hiking layers.", "Overcast skies with a 40% chance of rain.", "West winds at 12 mph may be stronger on exposed trails."] },
      climbing: { score: 3.8, label: "Less favorable", factors: ["A 40% chance of rain could make rock wet.", "West winds at 12 mph may affect exposed routes.", "Overcast skies and 54°F temperatures may feel cool."] },
      cycling: { score: 4.7, label: "A challenging ride", factors: ["Overcast skies and 54°F temperatures make for a cool ride.", "West wind at 12 mph could make exposed sections harder, depending on your direction.", "A 40% chance of rain could make riding surfaces slippery."] },
      golf: { score: 4.2, label: "Less favorable", factors: ["A 40% chance of rain may interrupt play.", "West wind at 12 mph could affect shots.", "Overcast skies and 54°F temperatures make for a cool round."] },
      skiing: { score: 0, label: "Out of season", factors: ["This example represents summer conditions with no ski season.", "There is no usable snow in this scenario.", "Check resort information for actual opening dates."] }
    }
  },
  {
    id: "rainier", name: "Mount Rainier", subtitle: "South Cascades · Example spot", x: 76, y: 70,
    conditions: {
      hiking: { score: 9.1, label: "A great-looking day", factors: ["Sunny skies with a comfortable 64°F temperature.", "Light northwest winds at 4 mph.", "Dry conditions make this an appealing example for hiking."] },
      climbing: { score: 8.3, label: "A promising climb", factors: ["Dry conditions and clear skies in this example.", "Light northwest winds at 4 mph.", "A 64°F temperature is comfortable, though sun exposure matters."] },
      cycling: { score: 9.0, label: "A great-looking ride", factors: ["Sunny skies and a comfortable 64°F in this example.", "Light northwest winds at 4 mph have little impact on most routes.", "Dry conditions are expected, though sun exposure matters."] },
      golf: { score: 9.0, label: "A great-looking day", factors: ["Sunny skies and a comfortable 64°F.", "Light northwest winds at 4 mph should have little impact.", "Dry conditions are expected in this example."] },
      skiing: { score: 0, label: "Out of season", factors: ["This example represents summer conditions with no ski season.", "Warm temperatures mean no skiable snow in this scenario.", "Check resort information for actual opening dates."] }
    }
  }
];

const sportNames = { hiking: "trail hiking", climbing: "climbing", cycling: "cycling", golf: "golf", skiing: "skiing" };
let sport = "hiking";
let selectedLocation = locations[0].id;
const pins = document.getElementById("map-pins");
const details = document.getElementById("details");
const dialog = document.getElementById("interest-dialog");

function renderDemo() {
  pins.replaceChildren();
  for (const location of locations) {
    const condition = location.conditions[sport];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "map-pin";
    if (condition.score < 5) button.classList.add("low-score");
    else if (condition.score < 7) button.classList.add("mid");
    if (location.id === selectedLocation) button.classList.add("selected");
    button.style.left = `${location.x}%`;
    button.style.top = `${location.y}%`;
    button.textContent = condition.score.toFixed(1);
    button.setAttribute("aria-label", `${location.name}: ${condition.score.toFixed(1)} out of 10 for ${sportNames[sport]}`);
    button.setAttribute("aria-pressed", String(location.id === selectedLocation));
    button.addEventListener("click", () => {
      selectedLocation = location.id;
      analytics.event("map_location_selected", { location_id: location.id, sport });
      renderDemo();
      pins.querySelector(`[data-location="${location.id}"]`).focus();
    });
    button.dataset.location = location.id;
    pins.append(button);
  }

  const location = locations.find((item) => item.id === selectedLocation);
  const condition = location.conditions[sport];
  details.innerHTML = `
    <div class="details-top"><span class="section-kicker">THE CONDITIONS</span><span>SIMULATED DATA</span></div>
    <h2>${location.name}</h2><p class="location-subtitle">${location.subtitle}</p>
    <div class="score-card"><div class="score-value">${condition.score.toFixed(1)}<small> / 10</small></div><div><strong>${condition.label}</strong><span>For ${sportNames[sport]}</span></div></div>
    <div class="details-divider"></div><h3>BEHIND THE SCORE</h3>
    <ul class="factor-list">${condition.factors.map((factor) => `<li><span aria-hidden="true">✳</span>${factor}</li>`).join("")}</ul>
    <p class="details-note">Example conditions, not live data. Scores are illustrative and should not be used to make safety decisions.</p>`;
}

function showPage() {
  const page = location.hash === "#demo" ? "demo" : "home";
  document.querySelectorAll(".page").forEach((section) => { section.hidden = section.id !== page; });
  document.querySelectorAll(".navigation [data-page-link]").forEach((link) => {
    if (link.dataset.pageLink === page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  document.title = page === "demo" ? "Explore the demo — SkyLens" : "SkyLens — Make the most of outside";
  analytics.pageChanged(page);
}

document.querySelectorAll(".activity").forEach((button) => {
  button.addEventListener("click", () => {
    sport = button.dataset.sport;
    analytics.event("sport_selected", { sport });
    document.querySelectorAll(".activity").forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    renderDemo();
  });
});

document.querySelectorAll("[data-open-interest]").forEach((button) => {
  button.addEventListener("click", () => {
    analytics.event("early_access_click");
    dialog.showModal();
  });
});
document.querySelectorAll('a[href="https://forms.gle/2sN2Dz3LeBFLhLZW8"]').forEach((link) => {
  link.addEventListener("click", () => analytics.event("survey_click"));
});
document.querySelectorAll("[data-close-dialog], .close-dialog").forEach((button) => {
  button.addEventListener("click", () => dialog.close());
});
dialog.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    dialog.close();
  }
});
window.addEventListener("hashchange", showPage);
renderDemo();
showPage();

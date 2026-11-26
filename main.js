// ==========================================
// 1. التنقل بين الأقسام (Navigation & Sidebar)
// ==========================================
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(".app-section");
const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebar-toggle");

if (sidebarToggle) {
  sidebarToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const targetSection = link.getAttribute("data-section");

    navLinks.forEach((l) => {
      l.classList.remove("bg-blue-500/10", "text-blue-400");
      l.classList.add("text-slate-300");
    });
    link.classList.add("bg-blue-500/10", "text-blue-400");
    link.classList.remove("text-slate-300");

    sections.forEach((sec) => {
      if (sec.id === targetSection) {
        sec.classList.remove("hidden");
      } else {
        sec.classList.add("hidden");
      }
    });
  });
});

// ==========================================
// 2. قسم Today in Space (NASA APOD API)
// ==========================================
const NASA_API_KEY = "HwR6wmzmdWB68zJRwWfHBwPwbCm6N8GgzmLwtknm";
const apodDateInput = document.getElementById("apod-date-input");
const loadDateBtn = document.getElementById("load-date-btn");
const todayApodBtn = document.getElementById("today-apod-btn");

const todayStr = new Date().toISOString().split("T")[0];
if (apodDateInput) {
  apodDateInput.max = todayStr;
  apodDateInput.value = todayStr;
}

async function getNasaApod(date = "") {
  const loadingEl = document.getElementById("apod-loading");
  const imgEl = document.getElementById("apod-image");

  try {
    if (loadingEl) loadingEl.classList.remove("hidden");
    if (imgEl) imgEl.classList.add("hidden");

    let url = `https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}`;
    if (date) url += `&date=${date}`;

    const response = await fetch(url);
    const data = await response.json();

    console.log("NASA APOD API Data:", data);

    if (data.error) {
      alert(data.error.message);
      return;
    }

    document.getElementById("apod-title").textContent = data.title || "No Title";
    document.getElementById("apod-date").textContent = `Astronomy Picture of the Day - ${data.date}`;
    document.getElementById("apod-date-detail").innerHTML = `<i class="far fa-calendar mr-2"></i>${data.date}`;
    document.getElementById("apod-date-info").textContent = data.date;
    document.getElementById("apod-explanation").textContent = data.explanation;
    document.getElementById("apod-media-type").textContent = data.media_type;
    document.getElementById("apod-copyright").textContent = data.copyright ? `© ${data.copyright}` : "© NASA/JPL";

    const dateLabelSpan = document.querySelector(".date-input-wrapper span");
    if (dateLabelSpan) dateLabelSpan.textContent = data.date;

    if (data.media_type === "image") {
      imgEl.src = data.url;
      imgEl.classList.remove("hidden");
    }
  } catch (error) {
    console.error("Error fetching NASA APOD:", error);
  } finally {
    if (loadingEl) loadingEl.classList.add("hidden");
  }
}

if (loadDateBtn) {
  loadDateBtn.addEventListener("click", () => {
    getNasaApod(apodDateInput.value);
  });
}

if (todayApodBtn) {
  todayApodBtn.addEventListener("click", () => {
    apodDateInput.value = todayStr;
    getNasaApod();
  });
}

// ==========================================
// 3. قسم Launches (SpaceDevs Launches API)
// ==========================================
async function getLaunches() {
  try {
    const response = await fetch("https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10");
    const data = await response.json();

    console.log("SpaceDevs Launches API Data:", data);

    const launches = data.results || [];
    if (launches.length === 0) return;

    const countDesktop = document.getElementById("launches-count");
    const countMobile = document.getElementById("launches-count-mobile");
    if (countDesktop) countDesktop.textContent = `${launches.length} Launches`;
    if (countMobile) countMobile.textContent = launches.length;

    renderFeaturedLaunch(launches[0]);
    renderLaunchesGrid(launches.slice(1));
  } catch (error) {
    console.error("Error fetching Launches:", error);
  }
}

function renderFeaturedLaunch(launch) {
  const container = document.getElementById("featured-launch");
  if (!container || !launch) return;

  const launchDate = new Date(launch.net);
  const imageUrl = launch.image?.image_url || "";

  container.innerHTML = `
    <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
      <div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
      
      <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
        <div class="flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-3 mb-4">
              <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                <i class="fas fa-star"></i> Featured Launch
              </span>
              <span class="px-4 py-1.5 bg-green-500/20 text-green-400 rounded-full text-sm font-semibold">
                ${launch.status?.abbrev || "Go"}
              </span>
            </div>
            <h3 class="text-3xl font-bold mb-3 leading-tight">${launch.name}</h3>
            <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
              <div class="flex items-center gap-2">
                <i class="fas fa-building"></i>
                <span>${launch.launch_service_provider?.name || "Unknown"}</span>
              </div>
              <div class="flex items-center gap-2">
                <i class="fas fa-rocket"></i>
                <span>${launch.rocket?.configuration?.name || "Rocket"}</span>
              </div>
            </div>

            <div class="grid xl:grid-cols-2 gap-4 mb-6">
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-calendar"></i> Launch Date
                </p>
                <p class="font-semibold">${launchDate.toDateString()}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-clock"></i> Launch Time
                </p>
                <p class="font-semibold">${launchDate.toUTCString().slice(17, 25)} UTC</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-map-marker-alt"></i> Location
                </p>
                <p class="font-semibold text-sm">${launch.pad?.location?.name || "Unknown"}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-globe"></i> Country
                </p>
                <p class="font-semibold">${launch.pad?.country?.name || "Unknown"}</p>
              </div>
            </div>

            <p class="text-slate-300 leading-relaxed mb-6">
              ${launch.mission?.description || "No mission description available."}
            </p>
          </div>

          <div class="flex flex-col md:flex-row gap-3">
            <button class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2 cursor-pointer">
              <i class="fas fa-info-circle"></i>
              View Full Details
            </button>
            <div class="icons self-end md:self-center flex gap-2">
              <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors cursor-pointer">
                <i class="far fa-heart"></i>
              </button>
              <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors cursor-pointer">
                <i class="fas fa-bell"></i>
              </button>
            </div>
          </div>
        </div>

        <div class="relative">
          <div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50 flex items-center justify-center">
            ${
              imageUrl
                ? `<img src="${imageUrl}" alt="${launch.name}" class="w-full h-full object-cover" />`
                : `<i class="fas fa-rocket text-9xl text-slate-700/50"></i>`
            }
            <div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderLaunchesGrid(launches) {
  const grid = document.getElementById("launches-grid");
  if (!grid) return;

  grid.innerHTML = launches
    .map((launch) => {
      const launchDate = new Date(launch.net);
      const imageUrl = launch.image?.image_url || "";

      return `
      <div class="launch-card bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">
        <div class="relative h-48 bg-slate-900/50 flex items-center justify-center overflow-hidden">
          ${
            imageUrl
              ? `<img src="${imageUrl}" alt="${launch.name}" class="launch-card-img w-full h-full object-cover transition-transform duration-500" style="transition: transform 0.4s ease;" />`
              : `<i class="fas fa-rocket text-5xl text-slate-700"></i>`
          }
          <div class="absolute top-3 right-3">
            <span class="px-3 py-1 bg-green-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold">
              ${launch.status?.abbrev || "Go"}
            </span>
          </div>
        </div>

        <div class="p-5">
          <div class="mb-3">
            <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">
              ${launch.name}
            </h4>
            <p class="text-sm text-slate-400 flex items-center gap-2">
              <i class="fas fa-building text-xs"></i>
              ${launch.launch_service_provider?.name || "Unknown"}
            </p>
          </div>
          <div class="space-y-2 mb-4">
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-calendar text-slate-500 w-4"></i>
              <span class="text-slate-300">${launchDate.toDateString()}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-clock text-slate-500 w-4"></i>
              <span class="text-slate-300">${launchDate.toUTCString().slice(17, 25)} UTC</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-rocket text-slate-500 w-4"></i>
              <span class="text-slate-300">${launch.rocket?.configuration?.name || "Rocket"}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
              <span class="text-slate-300 line-clamp-1">${launch.pad?.location?.name || "Unknown"}</span>
            </div>
          </div>

          <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
            <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold cursor-pointer">
              Details
            </button>
            <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors cursor-pointer">
              <i class="far fa-heart"></i>
            </button>
          </div>
        </div>
      </div>
    `;
    })
    .join("");

  document.querySelectorAll(".launch-card").forEach((card) => {
    const img = card.querySelector(".launch-card-img");
    if (img) {
      card.addEventListener("mouseenter", () => {
        img.style.transform = "scale(1.1)";
      });
      card.addEventListener("mouseleave", () => {
        img.style.transform = "scale(1)";
      });
    }
  });
}

// ==========================================
// 4. قسم Planets (Solar System OpenData API)
// ==========================================
let allPlanetsData = [];

async function getPlanets() {
  try {
    const response = await fetch("https://solar-system-opendata-proxy.vercel.app/api/planets");
    const data = await response.json();

    console.log("Solar System Planets API Data:", data);

    allPlanetsData = data.bodies || data;

    // بناء جدول Planet Comparison ديناميكياً من بيانات الـ API
    renderPlanetsTable(allPlanetsData);

    const planetCards = document.querySelectorAll(".planet-card");
    planetCards.forEach((card) => {
      card.addEventListener("click", () => {
        const planetId = card.getAttribute("data-planet-id").toLowerCase();
        showPlanetDetails(planetId);
      });
    });

    showPlanetDetails("earth");
  } catch (error) {
    console.error("Error fetching Planets:", error);
  }
}

function renderPlanetsTable(planets) {
  const tbody = document.getElementById("planet-comparison-tbody");
  if (!tbody || !Array.isArray(planets)) return;

  const planetColors = {
    mercury: "#94a3b8",
    venus: "#f97316",
    earth: "#3b82f6",
    mars: "#ef4444",
    jupiter: "#fb923c",
    saturn: "#facc15",
    uranus: "#22d3ee",
    neptune: "#3b82f6",
  };

  tbody.innerHTML = planets
    .map((planet) => {
      const id = (planet.englishName || planet.name || "").toLowerCase();
      const color = planetColors[id] || "#3b82f6";

      const distanceAU = planet.semimajorAxis
        ? (planet.semimajorAxis / 149597870.7).toFixed(2)
        : "N/A";
      const diameterKm = planet.meanRadius
        ? Math.round(planet.meanRadius * 2).toLocaleString()
        : "N/A";
      const massEarth = planet.mass
        ? ((planet.mass.massValue * Math.pow(10, planet.mass.massExponent)) / 5.972e24).toFixed(3)
        : "N/A";
      const orbitalPeriod = planet.sideralOrbit
        ? planet.sideralOrbit > 365
          ? `${(planet.sideralOrbit / 365.25).toFixed(1)} years`
          : `${Math.round(planet.sideralOrbit)} days`
        : "N/A";
      const moonsCount = planet.moons ? planet.moons.length : 0;

      let typeLabel = "Terrestrial";
      let badgeStyle =
        "background-color: rgba(249, 115, 22, 0.15); color: #fb923c; border: 1px solid rgba(249, 115, 22, 0.4);";

      if (id === "jupiter" || id === "saturn") {
        typeLabel = "Gas Giant";
        badgeStyle =
          "background-color: rgba(168, 85, 247, 0.15); color: #c084fc; border: 1px solid rgba(168, 85, 247, 0.4);";
      } else if (id === "uranus" || id === "neptune") {
        typeLabel = "Ice Giant";
        badgeStyle =
          "background-color: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.4);";
      }

      return `
        <tr class="hover:bg-slate-800/30 transition-colors">
          <td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10">
            <div class="flex items-center space-x-2 md:space-x-3">
              <div class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0" style="background-color: ${color};"></div>
              <span class="font-semibold text-sm md:text-base whitespace-nowrap">${planet.englishName || planet.name}</span>
            </div>
          </td>
          <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${distanceAU}</td>
          <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${diameterKm}</td>
          <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${massEarth}</td>
          <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${orbitalPeriod}</td>
          <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${moonsCount}</td>
          <td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
            <span style="${badgeStyle} padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 500; display: inline-block;">
              ${typeLabel}
            </span>
          </td>
        </tr>
      `;
    })
    .join("");
}

function showPlanetDetails(planetId) {
  const planet = allPlanetsData.find(
    (p) =>
      p.englishName?.toLowerCase() === planetId ||
      p.id?.toLowerCase() === planetId ||
      p.name?.toLowerCase() === planetId
  );

  if (!planet) return;

  document.getElementById("planet-detail-name").textContent = planet.englishName || planet.name;
  document.getElementById("planet-detail-image").src = `./assets/images/${planetId}.png`;

  if (planet.description) {
    document.getElementById("planet-detail-description").textContent = planet.description;
  }

  document.getElementById("planet-distance").textContent = planet.semimajorAxis
    ? `${(planet.semimajorAxis / 1e6).toFixed(1)}M km`
    : "N/A";
  document.getElementById("planet-radius").textContent = planet.meanRadius
    ? `${planet.meanRadius.toLocaleString()} km`
    : "N/A";
  document.getElementById("planet-mass").textContent = planet.mass
    ? `${planet.mass.massValue} × 10^${planet.mass.massExponent} kg`
    : "N/A";
  document.getElementById("planet-density").textContent = planet.density
    ? `${planet.density} g/cm³`
    : "N/A";
  document.getElementById("planet-orbital-period").textContent = planet.sideralOrbit
    ? `${planet.sideralOrbit} days`
    : "N/A";
  document.getElementById("planet-rotation").textContent = planet.sideralRotation
    ? `${planet.sideralRotation} hours`
    : "N/A";
  document.getElementById("planet-moons").textContent = planet.moons ? planet.moons.length : 0;
  document.getElementById("planet-gravity").textContent = planet.gravity
    ? `${planet.gravity} m/s²`
    : "N/A";

  document.getElementById("planet-discoverer").textContent = planet.discoveredBy || "Known since antiquity";
  document.getElementById("planet-discovery-date").textContent = planet.discoveryDate || "Ancient";
  document.getElementById("planet-body-type").textContent = planet.bodyType || "Planet";
  document.getElementById("planet-volume").textContent = planet.vol
    ? `${planet.vol.volValue} × 10^${planet.vol.volExponent} km³`
    : "N/A";

  document.getElementById("planet-perihelion").textContent = planet.perihelion
    ? `${(planet.perihelion / 1e6).toFixed(1)}M km`
    : "N/A";
  document.getElementById("planet-aphelion").textContent = planet.aphelion
    ? `${(planet.aphelion / 1e6).toFixed(1)}M km`
    : "N/A";
  document.getElementById("planet-eccentricity").textContent = planet.eccentricity ?? "N/A";
  document.getElementById("planet-inclination").textContent = planet.inclination ? `${planet.inclination}°` : "0.00°";
  document.getElementById("planet-axial-tilt").textContent = planet.axialTilt ? `${planet.axialTilt}°` : "N/A";
  document.getElementById("planet-temp").textContent = planet.avgTemp ? `${planet.avgTemp - 273}°C` : "N/A";
  document.getElementById("planet-escape").textContent = planet.escape
    ? `${(planet.escape / 1000).toFixed(1)} km/s`
    : "N/A";
}

// ==========================================
// 5. تشغيل الـ 3 APIs أول ما الصفحة تفتح
// ==========================================
getNasaApod();
getLaunches();
getPlanets();

// ==========================================
// 6. تشغيل زرار View Full Resolution (Modal)
// ==========================================
const fullResBtn = document.querySelector("#apod-image-container button");
const apodImage = document.getElementById("apod-image");

if (fullResBtn && apodImage) {
  fullResBtn.addEventListener("click", () => {
    const modal = document.createElement("div");
    modal.style.cssText = `
      position: fixed;
      inset: 0;
      z-index: 9999;
      background-color: rgba(0, 0, 0, 0.95);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    `;

    modal.innerHTML = `
      <div style="position: relative; display: flex; flex-direction: column; align-items: center; max-width: 700px; width: 100%;">
        <button id="close-modal-btn" style="align-self: flex-end; margin-bottom: 12px; color: white; background: #1e293b; border: 1px solid #334155; padding: 6px 14px; border-radius: 8px; cursor: pointer; font-weight: bold;">
          <i class="fas fa-times"></i> Close
        </button>
        <img src="${apodImage.src}" alt="Full Resolution" style="max-width: 100%; max-height: 75vh; object-fit: contain; border-radius: 12px;" />
      </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.closest("#close-modal-btn")) {
        modal.remove();
      }
    });
  });
}
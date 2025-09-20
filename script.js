// ---------- State ----------
const robot = {
  battery: 90,
  depth: 0.5,
  bins: { plants: 10, plastic: 5, glass: 2 }
};

// ---------- Helpers ----------
const qs = (sel) => document.querySelector(sel);
function setBar(barEl, textEl, value) {
  const clamped = Math.max(0, Math.min(100, value));
  barEl.style.width = clamped + "%";
  textEl.textContent = Math.round(clamped) + "%";
}
function refreshUI() {
  qs("#batteryText").textContent = robot.battery.toFixed(0) + "%";
  qs("#depthText").textContent = robot.depth.toFixed(1) + " m";
  setBar(qs("#plantsBar"), qs("#plantsText"), robot.bins.plants);
  setBar(qs("#plasticBar"), qs("#plasticText"), robot.bins.plastic);
  setBar(qs("#glassBar"), qs("#glassText"), robot.bins.glass);
}

// ---------- Simulated updates ----------
setInterval(() => {
  robot.battery = Math.max(0, robot.battery - 0.2);
  robot.depth = Math.abs(Math.sin(Date.now() / 60000)) * 2;

  robot.bins.plants = Math.min(100, robot.bins.plants + Math.random() * 0.5);
  robot.bins.plastic = Math.min(100, robot.bins.plastic + Math.random() * 0.3);
  robot.bins.glass = Math.min(100, robot.bins.glass + Math.random() * 0.2);
  refreshUI();
}, 2000);

refreshUI();

// ---------- Chart.js: Pollution ----------
const pollCtx = document.getElementById("pollChart");
const pollChart = new Chart(pollCtx, {
  type: "pie",
  data: {
    labels: ["PM2.5 (µg/m³)", "TDS (ppm)", "Turbidity (NTU)"],
    datasets: [
      {
        data: [12, 150, 3],
        backgroundColor: ["#6c8cff", "#34d399", "#f59e0b"],
        borderColor: "rgba(255,255,255,.08)",
        borderWidth: 1
      }
    ]
  },
  options: {
    responsive: true,
    plugins: {
      legend: { position: "bottom", labels: { color: "#e6e9ef" } }
    }
  }
});

// Update pollution + GPS every 3s
setInterval(() => {
  const pm = 10 + Math.random() * 10;
  const tds = 120 + Math.random() * 40;
  const turb = 2.5 + Math.random();

  pollChart.data.datasets[0].data = [pm, tds, turb];
  pollChart.update();

  const lat = 26.2 + (Math.random() - 0.5) * 0.01;
  const lng = 80.0 + (Math.random() - 0.5) * 0.01;
  marker.setLatLng([lat, lng]);
  qs("#latText").textContent = lat.toFixed(5);
  qs("#lngText").textContent = lng.toFixed(5);
}, 3000);

// ---------- Leaflet Map + style switch ----------
const map = L.map("map", { zoomControl: true }).setView([26.2, 80.0], 13);

const osm = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "© OpenStreetMap"
}).addTo(map);

const sat = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
  maxZoom: 19,
  attribution: "© Esri"
});

const baseLayers = { "OpenStreetMap": osm, "Satellite": sat };
L.control.layers(baseLayers, null, { position: "topright", collapsed: true }).addTo(map);

const marker = L.marker([26.2, 80.0]).addTo(map);

const mapStyleSelect = qs("#mapStyle");
if (mapStyleSelect) {
  mapStyleSelect.addEventListener("change", (e) => {
    const v = e.target.value;
    if (v === "sat") {
      if (map.hasLayer(osm)) map.removeLayer(osm);
      sat.addTo(map);
    } else {
      if (map.hasLayer(sat)) map.removeLayer(sat);
      osm.addTo(map);
    }
  });
}

// ---------- Chatbot ----------
function botReplyFor(msg) {
  const m = msg.toLowerCase();
  if (m.includes("pollution")) return "Pollution levels are moderate with ~45% organic waste mix.";
  if (m.includes("ph")) return "Water pH is around 7.2 (neutral).";
  if (m.includes("depth")) return "Current depth is ~3.4 m at the robot’s location.";
  return "I can share pollution, pH, or depth updates. Try asking one of those!";
}
function appendChat(sender, text) {
  const el = document.createElement("p");
  el.innerHTML = `<strong>${sender}:</strong> ${text}`;
  const box = qs("#chatBox");
  box.appendChild(el);
  box.scrollTop = box.scrollHeight;
}
qs("#sendBtn").addEventListener("click", () => {
  const input = qs("#userMsg");
  const text = input.value.trim();
  if (!text) return;
  appendChat("You", text);
  appendChat("Bot", botReplyFor(text));
  input.value = "";
});
qs("#userMsg").addEventListener("keydown", (e) => {
  if (e.key === "Enter") qs("#sendBtn").click();
});
setInterval(() => {
  const updates = [
    "Battery at 82%, functioning normally.",
    "Pollution rising near sector 5.",
    "Water pH stable at 7.1.",
    "Depth sensor: 3.5 m.",
    "Plastic bin at 65% filled."
  ];
  appendChat("Bot", updates[Math.floor(Math.random() * updates.length)]);
}, 10000);

// ---------- Button feedback ----------
["#btBtn", "#wifiBtn", "#rfBtn", "#autoBtn", "#manualBtn", "#returnBtn"].forEach(id => {
  const el = qs(id);
  if (el) el.addEventListener("click", () => el.classList.toggle("active"));
});

// ---------- Municipal selection ----------
const nigamSelect = qs("#nagarNigamSelect");
const nigamInfo = qs("#nagarNigamInfo");
nigamSelect.addEventListener("change", () => {
  const v = nigamSelect.value;
  if (v === "IMC") nigamInfo.textContent = "Selected: Indore Municipal Corporation (IMC).";
  else if (v === "BMC") nigamInfo.textContent = "Selected: Brihanmumbai Municipal Corporation (BMC).";
  else if (v === "DMC") nigamInfo.textContent = "Selected: Delhi Municipal Corporation (DMC).";
  else nigamInfo.textContent = "";
});

// ---------- Smart Dustbins animated fills ----------
window.addEventListener("load", () => {
  document.querySelectorAll(".bin-fill").forEach(bin => {
    const inner = bin.querySelector(".fill-inner");
    const fill = Number(bin.getAttribute("data-fill")) || 0;
    inner.style.width = fill + "%";
  });
});

// ---------- Media control stubs ----------
qs("#openStreamBtn").addEventListener("click", () => appendChat("Bot", "Stream opening… (placeholder)"));
qs("#snapBtn").addEventListener("click", () => appendChat("Bot", "Snapshot saved. (placeholder)"));

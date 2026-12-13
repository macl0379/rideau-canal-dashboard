const $ = (id) => document.getElementById(id);

const locations = {
  "dows-lake": "Dow's Lake",
  "fifth-avenue": "Fifth Avenue",
  "nac": "NAC"
};
const colors = ["#a0d5bc", "#ecc887", "#8dbceb"];
const charts = {};

function setStatus(element, status) {
  const classes = { Safe: "safe", Caution: "gold", Unsafe: "unsafe" };
  element.textContent = status;
  element.className = "pill " + (classes[status] || "neutral");
}

function formatMetric(value, unit) {
  return typeof value === "number" ? value.toFixed(1) + " " + unit : "—";
}

function renderCurrent(data) {
  for (const row of data.locations) {
    const field = (name) => $(row.location).querySelector('[data-field="' + name + '"]');
    setStatus(field("safetyStatus"), row.safetyStatus);
    field("avgIceThickness").textContent = formatMetric(row.avgIceThickness, "cm");
    field("avgSurfaceTemperature").textContent = formatMetric(row.avgSurfaceTemperature, "°C");
    field("maxSnowAccumulation").textContent = formatMetric(row.maxSnowAccumulation, "cm");
    field("avgExternalTemperature").textContent = formatMetric(row.avgExternalTemperature, "°C");
    field("iceRange").textContent = formatMetric(row.minIceThickness, "cm") + " – " + formatMetric(row.maxIceThickness, "cm");
    field("surfaceRange").textContent = formatMetric(row.minSurfaceTemperature, "°C") + " – " + formatMetric(row.maxSurfaceTemperature, "°C");
    field("readingCount").textContent = row.readingCount ?? "—";
    field("timestamp").textContent = row.timestamp ? "Window end: " + new Date(row.timestamp).toISOString() : "No completed aggregation yet";
  }
  setStatus($("overall-status"), data.overallStatus);
}

function renderHistory(rows) {
  Chart.defaults.color = "#99afb7";
  // Display the twelve five-minute windows in the last hour.
  const step = 5 * 60 * 1000;
  const end = Math.floor(Date.now() / step) * step;
  const times = Array.from({ length: 12 }, (_, i) => end - (11 - i) * step);
  const labels = times.map(time => new Date(time).toISOString().slice(11, 16));

  document.querySelectorAll("canvas[data-metric]").forEach(canvas => {
    const metric = canvas.dataset.metric;
    const datasets = Object.entries(locations).map(([location, name], i) => ({
      label: name,
      borderColor: colors[i],
      backgroundColor: colors[i],
      data: times.map(time => rows.find(row =>
        row.location === location && Date.parse(row.timestamp) === time
      )?.[metric] ?? null)
    }));

    if (charts[metric]) {
      charts[metric].data = { labels, datasets };
      charts[metric].update();
    } else {
      charts[metric] = new Chart(canvas, {
        type: "line",
        data: { labels, datasets },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          spanGaps: false,
          scales: { y: { title: { display: true, text: canvas.dataset.unit } } }
        }
      });
    }
  });
}

async function loadArchive() {
  const message = $("archive-message");

  message.textContent = "Loading historical data...";

  try {
    const response = await fetch("/api/archive");

    if (!response.ok) {
      throw new Error("Unable to retrieve archived data");
    }

    const rows = await response.json();

    renderArchive(rows);

    message.textContent = `${rows.length} archived records retrieved.`;

  } catch (error) {
    message.textContent = "Unable to retrieve historical data.";
    console.error(error);
  }
}

function renderArchive(rows) {
  const table = $("archive-table-body");

  table.replaceChildren();

  for (const row of rows) {
    const tr = document.createElement("tr");

    const values = [
      new Date(row.timestamp).toISOString(),
      locations[row.location],
      formatMetric(row.avgIceThickness, "cm"),
      formatMetric(row.avgSurfaceTemperature, "°C"),
      formatMetric(row.maxSnowAccumulation, "cm"),
      formatMetric(row.avgExternalTemperature, "°C")
    ];

    for (const value of values) {
      const td = document.createElement("td");
      td.textContent = value;
      tr.appendChild(td);
    }

    const statusCell = document.createElement("td");
    const badge = document.createElement("span");

    setStatus(badge, row.safetyStatus);

    statusCell.appendChild(badge);
    tr.appendChild(statusCell);

    table.appendChild(tr);
  }
}

$("load-archive").addEventListener("click", loadArchive);

async function refresh() {
  try {
    const current = await fetch("/api/current", { cache: "no-store" });
    const history = await fetch("/api/history", { cache: "no-store" });
    if (!current.ok || !history.ok) throw new Error("API request failed");

    renderCurrent(await current.json());
    renderHistory(await history.json());
    $("last-refresh").textContent = "Updated " + new Date().toLocaleTimeString();
    $("stale-message").hidden = true;
  } catch (error) {
    setStatus($("overall-status"), "Data Unavailable");
    document.querySelectorAll("[data-field='safetyStatus']").forEach(element =>
      setStatus(element, "Data Unavailable")
    );
    $("stale-message").hidden = false;
    console.error(error);
  } finally {
    setTimeout(refresh, 30000);
  }
}

refresh();

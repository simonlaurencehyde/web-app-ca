/*
 * Live weather section - OpenWeather API
 *
 * Here I have added the API key for open weather app without using Javascript.
 * I used ChatGPT to write this code as i did not understand the Javascript way
 * it was asking me to do. I understand in a real life application this would be unacceptable
 * as my API Key is visable in the frontend and not hidden into the backend but my skill level
 * just isnt there yet so I used this one
 */

const API_KEY = "3f2f09b53297f236e13db85ddff9eb18";
const BASE = "https://api.openweathermap.org/data/2.5/";
const DUBLIN = { lat: 53.3498, lon: -6.2603, label: "Dublin" };

const $ = (id) => document.getElementById(id);
const wxStatus = $("wx-status");

// Build the query string for a city name or coordinates
function query(where) {
  const q = where.city
    ? "q=" + encodeURIComponent(where.city)
    : "lat=" + where.lat + "&lon=" + where.lon;
  return q + "&appid=" + API_KEY + "&units=metric";
}

async function getJSON(url) {
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || "Request failed");
    err.code = res.status;
    throw err;
  }
  return data;
}

async function loadWeather(where) {
  wxStatus.textContent = "Loading weather…";
  try {
    const [now, fc] = await Promise.all([
      getJSON(BASE + "weather?" + query(where)),
      getJSON(BASE + "forecast?" + query(where)),
    ]);
    if (where.label) now.name = where.label;
    showNow(now);
    showForecast(fc);
    wxStatus.textContent = "";
  } catch (e) {
    if (e.code === 404) wxStatus.textContent = "City not found. Try adding the country, e.g. Paris, FR.";
    else if (e.code === 401) wxStatus.textContent = "The weather service rejected the API key.";
    else if (e.code === 429) wxStatus.textContent = "Too many requests. Please try again in a minute.";
    else wxStatus.textContent = "Couldn't reach the weather service. Check your connection.";
  }
}

// Time at the searched city (OpenWeather gives its UTC offset in seconds)
function cityTime(unix, offset) {
  return new Date((unix + offset) * 1000).toLocaleTimeString("en-IE", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

function compass(deg) {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

function showNow(d) {
  const w = d.weather[0];
  const off = d.timezone;
  $("wx-place").textContent = d.name + (d.sys.country ? ", " + d.sys.country : "");
  $("wx-time").textContent = "Local time " + cityTime(d.dt, off);
  $("wx-temp").textContent = Math.round(d.main.temp) + "°C";
  $("wx-desc").textContent = w.description;

  const stats = [
    ["Feels like", Math.round(d.main.feels_like) + "°C"],
    ["High / Low", Math.round(d.main.temp_max) + "° / " + Math.round(d.main.temp_min) + "°"],
    ["Humidity", d.main.humidity + "%"],
    ["Wind", Math.round(d.wind.speed * 3.6) + " km/h " + compass(d.wind.deg || 0)],
    ["Pressure", d.main.pressure + " hPa"],
    ["Visibility", d.visibility != null ? (d.visibility / 1000).toFixed(1) + " km" : "n/a"],
    ["Cloud cover", d.clouds.all + "%"],
    ["Sunrise", cityTime(d.sys.sunrise, off)],
    ["Sunset", cityTime(d.sys.sunset, off)],
  ];
  $("wx-stats").innerHTML = "";
  stats.forEach(([label, value]) => {
    const li = document.createElement("li");
    const s = document.createElement("span");
    const b = document.createElement("strong");
    s.textContent = label;
    b.textContent = value;
    li.append(s, b);
    $("wx-stats").append(li);
  });

  const night = d.dt < d.sys.sunrise || d.dt > d.sys.sunset;
  drawScene(w.id, night);
  $("wx-card").hidden = false;
}

// One card per day: the reading closest to midday, plus the day's high and low
function showForecast(fc) {
  const off = fc.city.timezone;
  const days = {};
  fc.list.forEach((item) => {
    const local = new Date((item.dt + off) * 1000);
    const key = local.toISOString().slice(0, 10);
    const day = (days[key] = days[key] || { items: [], min: Infinity, max: -Infinity });
    day.items.push({ item, hour: local.getUTCHours() });
    day.min = Math.min(day.min, item.main.temp_min);
    day.max = Math.max(day.max, item.main.temp_max);
  });
  const today = new Date((Date.now() / 1000 + off) * 1000).toISOString().slice(0, 10);
  const list = $("wx-forecast");
  list.innerHTML = "";
  Object.keys(days)
    .filter((k) => k !== today)
    .slice(0, 5)
    .forEach((k) => {
      const day = days[k];
      const mid = day.items.reduce((a, b) => (Math.abs(b.hour - 12) < Math.abs(a.hour - 12) ? b : a)).item;
      const w = mid.weather[0];
      const li = document.createElement("li");
      const name = new Date(k + "T12:00:00Z").toLocaleDateString("en-IE", { weekday: "short", timeZone: "UTC" });
      li.innerHTML =
        '<div class="day"></div><img alt=""><div class="desc" style="text-transform:capitalize;font-size:.85rem"></div><div class="range"></div>';
      li.querySelector(".day").textContent = name;
      li.querySelector("img").src = "https://openweathermap.org/img/wn/" + w.icon.replace("n", "d") + "@2x.png";
      li.querySelector("img").alt = w.description;
      li.querySelector(".desc").textContent = w.description;
      li.querySelector(".range").textContent = Math.round(day.max) + "° / " + Math.round(day.min) + "°";
      list.append(li);
    });
  $("wx-fc-title").hidden = false;
}

// Animated scene that matches the weather condition code
function drawScene(id, night) {
  const scene = $("wx-scene");
  scene.innerHTML = "";
  let type = "clear";
  if (id >= 200 && id < 300) type = "thunder";
  else if (id >= 300 && id < 400) type = "drizzle";
  else if (id >= 500 && id < 600) type = "rain";
  else if (id >= 600 && id < 700) type = "snow";
  else if (id >= 700 && id < 800) type = "mist";
  else if (id > 800) type = "clouds";
  scene.className = "wx-scene " + type + (night ? " night" : "");

  const add = (cls, style) => {
    const el = document.createElement("span");
    el.className = cls;
    Object.assign(el.style, style);
    scene.append(el);
  };
  const rand = (a, b) => a + Math.random() * (b - a);

  if (type === "clear" || type === "clouds") {
    if (night) {
      add("wx-moon", {});
      for (let i = 0; i < 40; i++)
        add("wx-star", { top: rand(5, 90) + "%", left: rand(2, 98) + "%", animationDelay: rand(0, 3) + "s" });
    } else {
      add("wx-sun", {});
    }
  }
  const clouds = { clear: 0, clouds: id === 801 ? 2 : 4, rain: 3, drizzle: 3, thunder: 4, snow: 3, mist: 0 }[type];
  for (let i = 0; i < clouds; i++)
    add("wx-cloud", {
      top: rand(8, 45) + "%",
      animationDuration: rand(22, 40) + "s",
      animationDelay: -rand(0, 40) + "s",
    });
  if (type === "rain" || type === "drizzle" || type === "thunder") {
    const n = type === "drizzle" ? 35 : 80;
    for (let i = 0; i < n; i++)
      add("wx-drop", {
        left: rand(0, 100) + "%",
        animationDuration: rand(0.5, 0.9) + "s",
        animationDelay: -rand(0, 1) + "s",
      });
  }
  if (type === "thunder") add("wx-flash", {});
  if (type === "snow") {
    for (let i = 0; i < 60; i++)
      add("wx-flake", {
        left: rand(-5, 100) + "%",
        width: rand(4, 8) + "px",
        height: rand(4, 8) + "px",
        animationDuration: rand(4, 9) + "s",
        animationDelay: -rand(0, 9) + "s",
      });
  }
  if (type === "mist") {
    for (let i = 0; i < 5; i++)
      add("wx-fog", { top: 15 + i * 17 + "%", animationDelay: -rand(0, 14) + "s" });
  }
}

function useLocation() {
  if (!navigator.geolocation) return loadWeather(DUBLIN);
  wxStatus.textContent = "Finding your location…";
  navigator.geolocation.getCurrentPosition(
    (pos) => loadWeather({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
    () => loadWeather(DUBLIN),
    { timeout: 8000 }
  );
}

$("wx-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const city = $("wx-city").value.trim();
  if (city) loadWeather({ city });
});
$("wx-locate").addEventListener("click", useLocation);

// Load straight away when the page opens
useLocation();

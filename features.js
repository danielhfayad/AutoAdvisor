const byId = id => document.getElementById(id);
function readLocal(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function writeLocal(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); }
  catch { byId("storageNote").hidden = false; }
}
const savedYears = readLocal("aaYears", {});
let recent = readLocal("aaRecent", []);
function remember(car) {
  recent = [car.id, ...recent.filter(id => id !== car.id)].slice(0,12);
  writeLocal("aaRecent", recent);
  if (!byId("library").hidden) renderLibrary();
}

function renderLibrary() {
  function item(car, saved) {
    const title = escapeHtml([car.year, car.make, car.model].join(" "));
    return `<article class="library-row">
      <button type="button" data-open="${car.id}"><img alt="" src="${escapeHtml(car.imageUrl)}">
        <span><b>${title}</b><small>${priceRange(car)} · AAS ${aasScore(car)} ${letterGrade(car.aas)}</small></span>
      </button>
      ${saved ? `<button class="btn" data-remove="${car.modelId}" aria-label="Remove ${title}">Remove</button>` : ""}
    </article>`;
  }
  byId("saved").innerHTML = models.filter(m => favorites.has(m.id))
    .map(m => item(variantForYear(m, savedYears[m.id]), true)).join("") || "Use the heart on a car to save it here.";
  byId("recent").innerHTML = recent.map(findCar).filter(Boolean).map(c => item(c,false)).join("") || "Open a vehicle to start your history.";
  byId("clearRecent").disabled = !recent.length;
}
function findCar(id) {
  for (const model of models) {
    const car = model.yearData.find(c => c.id === id);
    if (car) return car;
  }
}
function openById(id) {
  const car = findCar(id);
  if (car) openCarModal(models.find(m => m.id === car.modelId), car.year);
}
function vehicleLink(car) {
  const url = new URL(location.href);
  url.hash = "car/" + car.id;
  return url.href;
}
function handleLink() {
  if (!location.hash.startsWith("#car/")) return;
  const id = location.hash.slice(5);
  setPage("home");
  openById(id);
  if (findCar(id)) history.replaceState(null,"","#car/" + id);
}
function bindExtras() {
  function theme(dark) {
    document.documentElement.classList.toggle("dark", dark);
    byId("theme").textContent = dark ? "☀ Light" : "☾ Dark";
  }
  theme(readLocal("aaDark", false));
  byId("theme").onclick = () => {
    theme(!document.documentElement.classList.contains("dark"));
    writeLocal("aaDark",document.documentElement.classList.contains("dark"));
  };
  byId("navSaved").onclick = e => { e.preventDefault(); setPage("saved"); };
  byId("library").onclick = e => {
    const button = e.target.closest("button");
    if (!button) return;
    if (button.dataset.open) openById(button.dataset.open);
    if (button.dataset.remove) toggleFavorite(button.dataset.remove);
    if (button.id === "clearRecent") {
      recent = [];
      writeLocal("aaRecent", recent);
      renderLibrary();
    }
  };
  window.addEventListener("hashchange", handleLink);
  bindSuggestions();
}

let suggestions = [];
function bindSuggestions() {
  const input = els.searchInput;
  const list = byId("suggestions");
  let selected = -1;
  function close() {
    selected = -1;
    list.hidden = true;
    input.setAttribute("aria-expanded","false");
    input.removeAttribute("aria-activedescendant");
  }
  function show() {
    close();
    if (!input.value.trim() || !suggestions.length) return;
    list.innerHTML = suggestions.map((c,i) =>
      `<li role="option" aria-selected="false" id="suggest-${i}" data-index="${i}">${c.year} ${escapeHtml(c.make)} ${escapeHtml(c.model)}</li>`).join("");
    list.hidden = false;
    input.setAttribute("aria-expanded","true");
  }
  function choose(i) {
    const car = suggestions[i];
    input.value = [car.year,car.make,car.model].join(" ");
    close();
    applyFilters();
    openById(car.id);
  }
  input.addEventListener("input",show);
  input.addEventListener("focus",show);
  input.addEventListener("blur",close);
  input.form.addEventListener("submit",close);
  list.onmousedown = e => e.preventDefault();
  list.onclick = e => { if (e.target.dataset.index) choose(Number(e.target.dataset.index)); };
  input.onkeydown = e => {
    if (e.key === "Escape" && !list.hidden) { e.preventDefault(); close(); return; }
    if (e.key === "Enter" && selected >= 0) { e.preventDefault(); choose(selected); return; }
    if (!["ArrowUp","ArrowDown"].includes(e.key)) return;
    if (list.hidden) show();
    if (list.hidden) return;
    e.preventDefault();
    const n = suggestions.length;
    selected = e.key === "ArrowDown" ? (selected+1)%n : selected <= 0 ? n-1 : selected-1;
    Array.from(list.children).forEach((li,i) => li.setAttribute("aria-selected",String(i === selected)));
    input.setAttribute("aria-activedescendant","suggest-" + selected);
  };
}

// Illustrative configurations for the simulated catalog, not trim-specific specifications.
function quickFacts(car) {
  const id = car.modelId;
  const truck = car.body === "Truck";
  const drive = truck ? "4WD" : id.startsWith("subaru-") || id === "acura-rdx" ? "AWD" :
    ["ford-mustang","lexus-is"].includes(id) ? "RWD" : "FWD";
  const engine = id === "chevrolet-silverado" ? "V8" :
    ["ford-f-150","lexus-es","lexus-rx","lexus-is"].includes(id) ? "V6" : "4-cylinder";
  return `<h3>Example configuration</h3><p>Illustrative only. Equipment varies by year and trim.</p>
    <div class="fact-grid">${factItem("Drivetrain",drive)}${factItem("Seats",id === "ford-mustang" ? 4 : 5)}
    ${factItem("Engine",engine)}${factItem("Fuel","Gasoline")}</div>`;
}
function comparisonSummary(a,b) {
  const metrics = [
    ["AAS",a.aas,b.aas,false],
    ["Starting price",a.priceEstimateMin,b.priceEstimateMin,true],
    ["Avg MPG",avgMpg(a),avgMpg(b),false],
    ["Reliability",a.reliabilityScore,b.reliabilityScore,false]
  ];
  const title = c => escapeHtml(c.year+" "+c.make+" "+c.model);
  return `<table><thead><tr><th>Estimates</th><th>${title(a)}</th><th>${title(b)}</th></tr></thead>
    <tbody>${metrics.map(([name,x,y,lower]) => {
      const cell = (v,other) => {
        const win = lower ? v < other : v > other;
        return `<td class="${win ? "lead" : ""}">${lower ? money.format(v) : v}
          <small>${win ? lower ? "Lower" : "Higher" : v === other ? "Tie" : ""}</small></td>`;
      };
      return `<tr><th>${name}</th>${cell(x,y)}${cell(y,x)}</tr>`;
    }).join("")}</tbody></table>`;
}

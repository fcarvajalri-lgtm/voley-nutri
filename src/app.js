const defaultState = {
  profile: { name: "Jugador", weight: 75, position: "Armador" },
  dayType: "moderado",
  syncConfig: { supabaseUrl: "", supabaseAnonKey: "", lastSyncAt: null, source: "local" },
  meals: [
    {
      time: "Desayuno",
      dishName: "Avena cocida en leche con plátano",
      cookingMethod: "Cocido",
      kcal: 460, cho: 74, pro: 20, fat: 9, fiber: 7,
      components: ["Avena tradicional (70g)", "Leche descremada (250ml)", "Plátano (100g)"]
    },
    {
      time: "Almuerzo",
      dishName: "Pechuga de pollo a la plancha con arroz y palta",
      cookingMethod: "A la plancha",
      kcal: 740, cho: 82, pro: 52, fat: 21, fiber: 6,
      components: ["Pechuga de pollo (160g)", "Arroz blanco cocido (220g)", "Palta Hass (60g)", "Aceite de cocción (5g)"]
    }
  ]
};

let appState = JSON.parse(localStorage.getItem("voleynutri_pwa_v1")) || defaultState;

const scenarios = {
  descanso: { choPerKg: 3.5, proPerKg: 1.8, fatPerKg: 0.9, tip: "Día de descanso o técnica suave: reducimos carbohidratos manteniendo proteína alta para reparar tejido." },
  moderado: { choPerKg: 5.5, proPerKg: 1.8, fatPerKg: 1.0, tip: "Entreno moderado: apunta a ~5–7 g/kg de carbohidratos y ~1,6–2,0 g/kg de proteína repartida (~0,3 g/kg por comida)." },
  partido: { choPerKg: 7.5, proPerKg: 1.9, fatPerKg: 0.85, tip: "Día de partido/intenso: prioriza 1–4 g/kg CHO 1–4 h antes (bajo en grasa y fibra) + hidratación con sodio." },
  torneo: { choPerKg: 8.5, proPerKg: 2.0, fatPerKg: 0.8, tip: "Torneo (<8 h entre partidos): ~1,0–1,2 g/kg CHO por hora post-partido + 20–40 g de proteína y reposición hídrica." }
};

const foodsCL = typeof EXPANDED_FOODS_CL !== "undefined" ? [...EXPANDED_FOODS_CL] : [
  { name: "Pan Marraqueta (100 g)", kcal100: 270, cho100: 56, pro100: 8.5, fat100: 1.2 },
  { name: "Arroz blanco cocido (100 g)", kcal100: 130, cho100: 28, pro100: 2.7, fat100: 0.3 },
  { name: "Pechuga de pollo plancha (100 g)", kcal100: 165, cho100: 0, pro100: 31, fat100: 3.6 },
  { name: "Palta Hass chilena (100 g)", kcal100: 160, cho100: 8.5, pro100: 2.0, fat100: 14.7 }
];

const shoppingList = [
  { aisle: "Verdulería (usar primero)", item: "Palta Hass y plátanos", qty: "800 g + 7 unid", checked: false },
  { aisle: "Carnicería", item: "Pechuga de pollo / Posta negra", qty: "1,4 kg", checked: false },
  { aisle: "Panadería", item: "Marraqueta fresca", qty: "6 unidades", checked: true },
  { aisle: "Despensa", item: "Arroz grado 1 + Avena tradicional", qty: "1 kg + 500 g", checked: false },
  { aisle: "Lácteos", item: "Huevos + Yogurt proteico", qty: "18 unid + 5 potes", checked: false }
];

let currentPhotoBase64 = null;
let currentPhotoMime = "image/jpeg";
let analyzedDish = { dishName: "", cookingMethod: "plancha", confidence: "Alta", culinaryNote: "", digestibility: "Media (2–3 h antes)", items: [] };
let deferredInstallPrompt = null;
let syncClient = null;

function persist() {
  localStorage.setItem("voleynutri_pwa_v1", JSON.stringify(appState));
}

function getTargets() {
  const s = scenarios[appState.dayType] || scenarios.moderado;
  const w = Number(appState.profile.weight) || 75;
  const cho = Math.round(w * s.choPerKg);
  const pro = Math.round(w * s.proPerKg);
  const fat = Math.round(w * s.fatPerKg);
  const kcal = cho * 4 + pro * 4 + fat * 9;
  return { kcal, cho, pro, fat, tip: s.tip };
}

function render() {
  document.getElementById("header-profile-badge").textContent = `${appState.profile.weight} kg · ${appState.profile.position}`;
  const target = getTargets();

  const totals = appState.meals.reduce((acc, m) => ({
    kcal: acc.kcal + m.kcal, cho: acc.cho + m.cho, pro: acc.pro + m.pro, fat: acc.fat + m.fat
  }), { kcal: 0, cho: 0, pro: 0, fat: 0 });

  document.getElementById("sport-tip-text").textContent = target.tip;
  document.getElementById("kcal-consumed").textContent = Math.round(totals.kcal);
  document.getElementById("kcal-target").textContent = target.kcal;
  const diff = target.kcal - Math.round(totals.kcal);
  document.getElementById("kcal-left").textContent = diff >= 0 ? `Restan ${diff} kcal` : `+${Math.abs(diff)} kcal`;

  updateBar("cho", totals.cho, target.cho);
  updateBar("pro", totals.pro, target.pro);
  updateBar("fat", totals.fat, target.fat);

  document.querySelectorAll(".day-pill").forEach(el => {
    el.className = el.dataset.day === appState.dayType
      ? "day-pill shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-400 text-slate-950 border border-amber-400"
      : "day-pill shrink-0 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700";
  });

  const mealList = document.getElementById("meal-list");
  mealList.innerHTML = appState.meals.map((m, idx) => `
    <div class="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm space-y-1.5">
      <div class="flex justify-between items-start gap-2">
        <div>
          <div class="flex items-center gap-1.5">
            <span class="text-[10px] font-bold uppercase text-emerald-600">${m.time}</span>
            ${m.cookingMethod ? `<span class="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">${m.cookingMethod}</span>` : ""}
          </div>
          <p class="text-xs font-extrabold text-slate-900 mt-0.5">${m.dishName}</p>
        </div>
        <div class="text-right shrink-0">
          <span class="text-xs font-extrabold text-slate-900 block">${Math.round(m.kcal)} kcal</span>
          <button onclick="removeMeal(${idx})" class="text-[10px] text-rose-500 hover:underline">Quitar</button>
        </div>
      </div>
      ${m.components ? `<p class="text-[11px] text-slate-500 leading-snug">${m.components.join(" · ")}</p>` : ""}
      <p class="text-[11px] font-medium text-slate-600 pt-0.5">C: ${Math.round(m.cho)}g · P: ${Math.round(m.pro)}g · G: ${Math.round(m.fat)}g</p>
    </div>
  `).join("");

  renderShopping();
  renderFoodCatalog();
}

function updateBar(key, val, max) {
  document.getElementById(`${key}-text`).textContent = `${Math.round(val)}/${max}g`;
  const pct = Math.min(100, Math.round((val / max) * 100));
  document.getElementById(`${key}-bar`).style.width = `${pct}%`;
}

function setDayType(dayKey) {
  appState.dayType = dayKey;
  persist();
  render();
  if (syncClient && syncClient.session?.user?.id) {
    syncClient.upsertDayLoad({ dayType: dayKey, source: "manual_pwa" }).catch(() => {});
  }
}

function removeMeal(idx) {
  appState.meals.splice(idx, 1);
  persist();
  render();
}

function addQuickChileanMeal() {
  appState.meals.push({
    time: "Pre-entreno / Once",
    dishName: "Marraqueta con palta y huevo revuelto",
    cookingMethod: "Sartén suave",
    kcal: 420, cho: 58, pro: 16, fat: 13, fiber: 5,
    components: ["Pan marraqueta (100g)", "Huevo revuelto (60g)", "Palta Hass (40g)"]
  });
  persist();
  render();
}

function openProfileModal() {
  document.getElementById("prof-name").value = appState.profile.name;
  document.getElementById("prof-weight").value = appState.profile.weight;
  document.getElementById("prof-pos").value = appState.profile.position;
  document.getElementById("gemini-api-key").value = localStorage.getItem("gemini_byok_key") || "";
  document.getElementById("profile-modal").classList.remove("hidden");
  document.getElementById("profile-modal").classList.add("flex");
}

function saveProfile() {
  appState.profile.name = document.getElementById("prof-name").value || "Jugador";
  appState.profile.weight = Number(document.getElementById("prof-weight").value) || 75;
  appState.profile.position = document.getElementById("prof-pos").value;
  const key = document.getElementById("gemini-api-key").value.trim();
  if (key) localStorage.setItem("gemini_byok_key", key);
  else localStorage.removeItem("gemini_byok_key");
  persist();
  closeModal("profile-modal");
  render();
}

function openPhotoModal() {
  document.getElementById("photo-modal").classList.remove("hidden");
  document.getElementById("photo-modal").classList.add("flex");
}

function handlePhotoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  currentPhotoMime = file.type || "image/jpeg";
  const reader = new FileReader();
  reader.onload = async (e) => {
    const dataUrl = e.target.result;
    document.getElementById("photo-preview-img").src = dataUrl;
    document.getElementById("photo-preview-wrap").classList.remove("hidden");
    document.getElementById("btn-reanalyze").classList.remove("hidden");
    currentPhotoBase64 = dataUrl.split(",")[1];
    await runDishAnalysis(file.name);
  };
  reader.readAsDataURL(file);
}

async function reanalyzePhoto() {
  if (!currentPhotoBase64) return;
  await runDishAnalysis("reanalisis");
}

async function runDishAnalysis(fileNameHint) {
  const badge = document.getElementById("photo-mode-badge");
  const apiKey = localStorage.getItem("gemini_byok_key");
  const userHint = document.getElementById("photo-context-hint").value.trim();

  if (apiKey) {
    badge.textContent = "Analizando con Gemini 2.5 Flash...";
    try {
      const prompt = `Eres un nutricionista deportivo experto en gastronomía chilena y análisis visual de platos.
Analiza la imagen de comida${userHint ? ` (contexto del usuario: "${userHint}")` : ""} y devuelve EXCLUSIVAMENTE un objeto JSON válido con esta estructura exacta:
{
  "dishName": "Nombre completo de la preparación o plato",
  "cookingMethod": "plancha | cocido | guiso | salteado | frito",
  "confidence": "Alta | Media | Baja",
  "culinaryNote": "Breve explicación técnica de la preparación detectada, salsas/caldos y grasas ocultas estimadas",
  "digestibility": "Rápida (<1.5 h pre-cancha) | Media (2-3 h antes) | Lenta (>3 h, post-entreno)",
  "items": [
    {
      "name": "Nombre del componente o grasa de cocción",
      "role": "base | proteina | acompanamiento | grasa_coccion | salsa_caldo",
      "grams": 150,
      "kcal100": 130,
      "cho100": 28,
      "pro100": 2.7,
      "fat100": 0.3,
      "fiber100": 0.4
    }
  ]
}`;

      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inline_data: { mime_type: currentPhotoMime, data: currentPhotoBase64 } }
            ]
          }],
          generationConfig: { responseMimeType: "application/json" }
        })
      });

      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error("Respuesta vacía de Gemini");
      analyzedDish = JSON.parse(rawText);
      badge.textContent = "IA Real · Gemini 2.5 Flash";
      renderDishEditor();
      return;
    } catch (err) {
      console.error(err);
      badge.textContent = "Fallback Demo (revisa API Key)";
    }
  } else {
    badge.textContent = "Modo Demo (configura API Key en ⚙️)";
  }

  const hintLower = (userHint + " " + fileNameHint).toLowerCase();
  if (hintLower.includes("cazuela") || hintLower.includes("sopa") || hintLower.includes("caldo")) {
    analyzedDish = {
      dishName: "Cazuela de vacuno casera con papa, zapallo y choclo",
      cookingMethod: "guiso",
      confidence: "Alta",
      culinaryNote: "Preparación cocida en caldo con verduras almidonadas y grasa natural del corte de vacuno.",
      digestibility: "Media (2–3 h antes de entrenar)",
      items: [
        { name: "Carne de vacuno cocida", role: "proteina", grams: 120, kcal100: 195, cho100: 0, pro100: 27, fat100: 9, fiber100: 0 },
        { name: "Papa cocida + Zapallo camote", role: "base", grams: 180, kcal100: 68, cho100: 15.5, pro100: 1.6, fat100: 0.1, fiber100: 1.8 },
        { name: "Trozo de choclo cocido", role: "acompanamiento", grams: 80, kcal100: 96, cho100: 21, pro100: 3.4, fat100: 1.5, fiber100: 2.4 },
        { name: "Caldo de cocción con sofrito", role: "salsa_caldo", grams: 200, kcal100: 22, cho100: 1.5, pro100: 1.2, fat100: 1.2, fiber100: 0.2 }
      ]
    };
  } else {
    analyzedDish = {
      dishName: userHint ? `Preparación: ${userHint}` : "Tallarines con salsa boloñesa casera",
      cookingMethod: "guiso",
      confidence: "Alta",
      culinaryNote: "Pasta cocida con salsa de carne y tomate sofrita en aceite.",
      digestibility: "Media (2–3 h antes de entrenar)",
      items: [
        { name: "Pasta / Tallarines cocidos", role: "base", grams: 220, kcal100: 131, cho100: 25, pro100: 5, fat100: 1.1, fiber100: 1.8 },
        { name: "Salsa boloñesa (carne + tomate)", role: "proteina", grams: 150, kcal100: 128, cho100: 5.5, pro100: 14.5, fat100: 5.2, fiber100: 1.1 },
        { name: "Aceite de sofrito estimado", role: "grasa_coccion", grams: 8, kcal100: 884, cho100: 0, pro100: 0, fat100: 100, fiber100: 0 }
      ]
    };
  }
  renderDishEditor();
}

function renderDishEditor() {
  document.getElementById("dish-name-input").value = analyzedDish.dishName;
  document.getElementById("cooking-method-select").value = analyzedDish.cookingMethod || "plancha";
  document.getElementById("dish-confidence").textContent = `Confianza ${analyzedDish.confidence || "Alta"}`;
  document.getElementById("dish-culinary-note").textContent = analyzedDish.culinaryNote || "";
  document.getElementById("digestibility-badge").textContent = analyzedDish.digestibility || "Media (2–3 h antes)";

  const container = document.getElementById("detected-items-editor");
  container.innerHTML = analyzedDish.items.map((item, idx) => `
    <div class="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
      <div class="flex justify-between items-center text-xs font-bold gap-2">
        <span>${item.name}</span>
        <span id="item-grams-label-${idx}" class="shrink-0 text-emerald-700">${item.grams} g</span>
      </div>
      <input type="range" min="0" max="450" step="5" value="${item.grams}"
        oninput="updatePhotoItem(${idx}, this.value)"
        class="w-full accent-emerald-600 mt-1.5" />
    </div>
  `).join("");

  updateModalTotals();
  document.getElementById("photo-analysis-result").classList.remove("hidden");
}

function applyCookingFactor() {
  const method = document.getElementById("cooking-method-select").value;
  analyzedDish.cookingMethod = method;
  const digestMap = {
    plancha: "Rápida a Media (1.5–2.5 h antes)",
    cocido: "Rápida (<2 h antes de cancha)",
    guiso: "Media (2–3 h antes)",
    salteado: "Media (2–3 h antes)",
    frito: "Lenta (>3 h · post-entreno)"
  };
  document.getElementById("digestibility-badge").textContent = digestMap[method];
}

function addHiddenOilComponent() {
  analyzedDish.items.push({
    name: "Aceite de cocción / Aderezo",
    role: "grasa_coccion",
    grams: 10,
    kcal100: 884, cho100: 0, pro100: 0, fat100: 100, fiber100: 0
  });
  renderDishEditor();
}

function updatePhotoItem(idx, val) {
  analyzedDish.items[idx].grams = Number(val);
  document.getElementById(`item-grams-label-${idx}`).textContent = `${val} g`;
  updateModalTotals();
}

function updateModalTotals() {
  const sum = analyzedDish.items.reduce((acc, it) => {
    const r = it.grams / 100;
    return {
      kcal: acc.kcal + (it.kcal100 || 0) * r,
      cho: acc.cho + (it.cho100 || 0) * r,
      pro: acc.pro + (it.pro100 || 0) * r,
      fat: acc.fat + (it.fat100 || 0) * r,
      fiber: acc.fiber + (it.fiber100 || 0) * r
    };
  }, { kcal: 0, cho: 0, pro: 0, fat: 0, fiber: 0 });

  document.getElementById("modal-total-kcal").textContent = `${Math.round(sum.kcal)} kcal`;
  document.getElementById("modal-total-macros").textContent =
    `${Math.round(sum.cho)}g C · ${Math.round(sum.pro)}g P · ${Math.round(sum.fat)}g G · ${Math.round(sum.fiber)}g Fibra`;
}

function savePhotoMeal() {
  const finalDishName = document.getElementById("dish-name-input").value.trim() || "Preparación registrada";
  const sum = analyzedDish.items.reduce((acc, it) => {
    const r = it.grams / 100;
    return {
      kcal: acc.kcal + (it.kcal100 || 0) * r,
      cho: acc.cho + (it.cho100 || 0) * r,
      pro: acc.pro + (it.pro100 || 0) * r,
      fat: acc.fat + (it.fat100 || 0) * r,
      fiber: acc.fiber + (it.fiber100 || 0) * r
    };
  }, { kcal: 0, cho: 0, pro: 0, fat: 0, fiber: 0 });

  appState.meals.push({
    time: "Comida (Foto IA)",
    dishName: finalDishName,
    cookingMethod: analyzedDish.cookingMethod,
    ...sum,
    components: analyzedDish.items.filter(i => i.grams > 0).map(i => `${i.name} (${i.grams}g)`)
  });

  persist();
  closeModal("photo-modal");
  document.getElementById("photo-analysis-result").classList.add("hidden");
  render();
}

function openLabelModal() {
  document.getElementById("label-modal").classList.remove("hidden");
  document.getElementById("label-modal").classList.add("flex");
}

function saveScannedChileanProduct() {
  appState.meals.push({
    time: "Post-entreno (Etiqueta CL)",
    dishName: "Yogurt Proteico Soprole (155 g)",
    cookingMethod: "Envasado CL",
    kcal: 105, cho: 9, pro: 12, fat: 2.3, fiber: 0,
    components: ["1 pote (155g) verificado Decreto 977"]
  });
  persist();
  closeModal("label-modal");
  render();
}

function toggleSyncModal() {
  document.getElementById("sync-modal").classList.remove("hidden");
  document.getElementById("sync-modal").classList.add("flex");
}

function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
  document.getElementById(id).classList.remove("flex");
}

function renderShopping() {
  document.getElementById("shopping-items").innerHTML = shoppingList.map((s, i) => `
    <label class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
      <div class="flex items-center gap-2.5">
        <input type="checkbox" ${s.checked ? "checked" : ""} onchange="shoppingList[${i}].checked = !shoppingList[${i}].checked; renderShopping();" class="accent-emerald-600 w-4 h-4" />
        <div class="${s.checked ? "line-through text-slate-400" : ""}">
          <p class="font-bold">${s.item}</p>
          <p class="text-[10px] text-slate-400">${s.aisle}</p>
        </div>
      </div>
      <span class="font-semibold text-slate-700">${s.qty}</span>
    </label>
  `).join("");
}

function renderFoodCatalog() {
  const q = (document.getElementById("food-search").value || "").toLowerCase();
  const filtered = foodsCL.filter(f => f.name.toLowerCase().includes(q));
  document.getElementById("food-catalog-list").innerHTML = filtered.map(f => `
    <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center text-xs">
      <div>
        <p class="font-bold text-slate-800">${f.name}</p>
        <p class="text-[10px] text-slate-500">${f.unitLabel || "Porción"} · C: ${f.cho100}g · P: ${f.pro100}g · G: ${f.fat100}g</p>
      </div>
      <span class="font-bold text-emerald-700">${f.kcal100} kcal</span>
    </div>
  `).join("");
}

function switchTab(tab) {
  ["hoy", "alimentos", "compras"].forEach(t => {
    document.getElementById(`tab-${t}`).classList.toggle("hidden", t !== tab);
    document.getElementById(`nav-${t}`).className = t === tab
      ? "flex flex-col items-center text-emerald-600 font-semibold"
      : "flex flex-col items-center text-slate-400";
  });
}

// Registro de Service Worker e instalación PWA
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => console.warn("SW no registrado:", err));
  });
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  const installBtn = document.getElementById("install-pwa-btn");
  if (installBtn) installBtn.classList.remove("hidden");
});

async function installPWA() {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  const installBtn = document.getElementById("install-pwa-btn");
  if (installBtn) installBtn.classList.add("hidden");
}

render();

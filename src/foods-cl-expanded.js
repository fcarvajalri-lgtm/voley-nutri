const COOKING_ADJUSTMENTS = {
  crudo_a_cocido_arroz: { factor: 2.6, note: "100 g de arroz seco rinden aprox. 260 g cocidos al absorber agua." },
  crudo_a_cocido_pasta: { factor: 2.2, note: "100 g de pasta seca rinden aprox. 220 g cocidos." },
  crudo_a_cocido_legumbres: { factor: 2.3, note: "100 g de legumbres secas rinden aprox. 230 g cocidas." },
  pollo_merma_coccion: { factor: 0.75, note: "100 g de pechuga cruda rinden aprox. 75 g cocidos por pérdida de agua." },
  vacuno_merma_coccion: { factor: 0.72, note: "100 g de corte magro crudo rinden aprox. 72 g cocidos." }
};

const EXPANDED_FOODS_CL = [
  { id: "marraqueta", category: "Panes y Masas", name: "Pan Marraqueta / Batido (100 g)", unitLabel: "1 unidad (~100 g)", gramsPerUnit: 100, kcal100: 270, cho100: 56.0, pro100: 8.5, fat100: 1.2, fiber100: 2.8 },
  { id: "hallulla", category: "Panes y Masas", name: "Pan Hallulla (100 g)", unitLabel: "1 unidad (~100 g)", gramsPerUnit: 100, kcal100: 305, cho100: 58.0, pro100: 8.0, fat100: 4.5, fiber100: 2.4 },
  { id: "pan_molde_integral", category: "Panes y Masas", name: "Pan de molde integral (100 g)", unitLabel: "2 rebanadas (~60 g)", gramsPerUnit: 60, kcal100: 247, cho100: 41.0, pro100: 9.8, fat100: 4.2, fiber100: 6.5 },
  { id: "avena_hojuelas", category: "Cereales y Tubérculos", name: "Avena tradicional en hojuelas seca (100 g)", unitLabel: "1/2 taza (~45 g)", gramsPerUnit: 45, kcal100: 379, cho100: 66.3, pro100: 13.2, fat100: 6.5, fiber100: 10.1 },
  { id: "avena_cocida", category: "Cereales y Tubérculos", name: "Avena cocida en agua (100 g)", unitLabel: "1 taza (~230 g)", gramsPerUnit: 230, kcal100: 68, cho100: 12.0, pro100: 2.4, fat100: 1.4, fiber100: 1.7 },
  { id: "arroz_blanco_cocido", category: "Cereales y Tubérculos", name: "Arroz blanco cocido (100 g)", unitLabel: "1 taza (~160 g)", gramsPerUnit: 160, kcal100: 130, cho100: 28.0, pro100: 2.7, fat100: 0.3, fiber100: 0.4 },
  { id: "arroz_integral_cocido", category: "Cereales y Tubérculos", name: "Arroz integral cocido (100 g)", unitLabel: "1 taza (~165 g)", gramsPerUnit: 165, kcal100: 112, cho100: 23.5, pro100: 2.6, fat100: 0.9, fiber100: 1.8 },
  { id: "fideos_cocidos", category: "Cereales y Tubérculos", name: "Fideos / Tallarines cocidos (100 g)", unitLabel: "1 plato (~200 g)", gramsPerUnit: 200, kcal100: 131, cho100: 25.0, pro100: 5.0, fat100: 1.1, fiber100: 1.8 },
  { id: "papa_cocida", category: "Cereales y Tubérculos", name: "Papa cocida sin piel (100 g)", unitLabel: "1 mediana (~150 g)", gramsPerUnit: 150, kcal100: 86, cho100: 20.0, pro100: 1.7, fat100: 0.1, fiber100: 1.8 },
  { id: "camote_cocido", category: "Cereales y Tubérculos", name: "Camote / Batata cocida (100 g)", unitLabel: "1 mediana (~140 g)", gramsPerUnit: 140, kcal100: 90, cho100: 20.7, pro100: 2.0, fat100: 0.1, fiber100: 3.3 },
  { id: "porotos_cocidos", category: "Legumbres", name: "Porotos cocidos (100 g)", unitLabel: "1 taza (~175 g)", gramsPerUnit: 175, kcal100: 127, cho100: 22.8, pro100: 8.7, fat100: 0.5, fiber100: 6.4 },
  { id: "lentejas_cocidas", category: "Legumbres", name: "Lentejas cocidas (100 g)", unitLabel: "1 taza (~180 g)", gramsPerUnit: 180, kcal100: 116, cho100: 20.1, pro100: 9.0, fat100: 0.4, fiber100: 7.9 },
  { id: "pollo_pechuga_cocida", category: "Proteínas", name: "Pechuga de pollo cocida / plancha (100 g)", unitLabel: "1 filete (~150 g)", gramsPerUnit: 150, kcal100: 165, cho100: 0.0, pro100: 31.0, fat100: 3.6, fiber100: 0.0 },
  { id: "pavo_pechuga_cocida", category: "Proteínas", name: "Pechuga de pavo cocida / plancha (100 g)", unitLabel: "1 filete (~150 g)", gramsPerUnit: 150, kcal100: 147, cho100: 0.0, pro100: 30.1, fat100: 2.1, fiber100: 0.0 },
  { id: "vacuno_posta_cocida", category: "Proteínas", name: "Carne vacuno magra cocida (100 g)", unitLabel: "1 porción (~140 g)", gramsPerUnit: 140, kcal100: 175, cho100: 0.0, pro100: 29.5, fat100: 5.5, fiber100: 0.0 },
  { id: "salmon_cocido", category: "Proteínas", name: "Salmón cocido / al horno (100 g)", unitLabel: "1 trozo (~150 g)", gramsPerUnit: 150, kcal100: 206, cho100: 0.0, pro100: 22.1, fat100: 12.4, fiber100: 0.0 },
  { id: "jurel_al_agua", category: "Proteínas", name: "Jurel al agua escurrido (100 g)", unitLabel: "1/2 lata (~100 g)", gramsPerUnit: 100, kcal100: 141, cho100: 0.0, pro100: 20.5, fat100: 6.0, fiber100: 0.0 },
  { id: "atun_al_agua", category: "Proteínas", name: "Atún al agua escurrido (100 g)", unitLabel: "1 lata escurrida (~110 g)", gramsPerUnit: 110, kcal100: 116, cho100: 0.0, pro100: 25.5, fat100: 0.8, fiber100: 0.0 },
  { id: "huevo_entero", category: "Proteínas", name: "Huevo de gallina entero (100 g)", unitLabel: "1 unidad (~55 g)", gramsPerUnit: 55, kcal100: 143, cho100: 0.7, pro100: 12.6, fat100: 9.5, fiber100: 0.0 },
  { id: "quesillo_fresco", category: "Lácteos", name: "Quesillo fresco chileno (100 g)", unitLabel: "1 trozo (~80 g)", gramsPerUnit: 80, kcal100: 115, cho100: 3.2, pro100: 13.5, fat100: 5.2, fiber100: 0.0 },
  { id: "yogurt_proteico", category: "Lácteos", name: "Yogurt proteico natural (100 g)", unitLabel: "1 pote (~155 g)", gramsPerUnit: 155, kcal100: 68, cho100: 5.8, pro100: 7.7, fat100: 1.5, fiber100: 0.0 },
  { id: "palta_hass", category: "Grasas y Frutas", name: "Palta Hass chilena (100 g)", unitLabel: "1/2 unidad (~75 g)", gramsPerUnit: 75, kcal100: 160, cho100: 8.5, pro100: 2.0, fat100: 14.7, fiber100: 6.7 },
  { id: "aceite_maravilla_oliva", category: "Grasas y Frutas", name: "Aceite vegetal / de oliva (100 g)", unitLabel: "1 cucharada (~12.4 g)", gramsPerUnit: 12.4, kcal100: 884, cho100: 0.0, pro100: 0.0, fat100: 100.0, fiber100: 0.0 },
  { id: "platano", category: "Grasas y Frutas", name: "Plátano (100 g)", unitLabel: "1 mediano (~110 g)", gramsPerUnit: 110, kcal100: 89, cho100: 22.8, pro100: 1.1, fat100: 0.3, fiber100: 2.6 },
  { id: "cazuela_vacuno", category: "Preparaciones Chile", name: "Cazuela de vacuno casera (100 g)", unitLabel: "1 plato hondo (~450 g)", gramsPerUnit: 450, kcal100: 91, cho100: 9.3, pro100: 6.2, fat100: 3.1, fiber100: 1.4 },
  { id: "charquican_casero", category: "Preparaciones Chile", name: "Charquicán tradicional casero (100 g)", unitLabel: "1 plato (~380 g)", gramsPerUnit: 380, kcal100: 116, cho100: 14.2, pro100: 5.8, fat100: 3.9, fiber100: 2.6 },
  { id: "porotos_con_rienda", category: "Preparaciones Chile", name: "Porotos con rienda (100 g)", unitLabel: "1 plato (~400 g)", gramsPerUnit: 400, kcal100: 122, cho100: 18.4, pro100: 6.9, fat100: 2.2, fiber100: 4.5 },
  { id: "pastel_de_choclo", category: "Preparaciones Chile", name: "Pastel de choclo casero (100 g)", unitLabel: "1 porción (~350 g)", gramsPerUnit: 350, kcal100: 168, cho100: 16.5, pro100: 7.4, fat100: 8.1, fiber100: 2.1 },
  { id: "empanada_horno_pino", category: "Preparaciones Chile", name: "Empanada de horno de pino tradicional (100 g)", unitLabel: "1 unidad (~180 g)", gramsPerUnit: 180, kcal100: 265, cho100: 24.5, pro100: 8.8, fat100: 14.6, fiber100: 1.6 }
];

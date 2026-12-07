/* ==========================================================
   BOWL’D – script
   1. Data         (menu, ingredients, prices)
   2. Helpers      (price, layers, drawing the live preview)
   3. Pages        (home, menu, build, checkout, contact)
   4. Router       (shows one "page" at a time)
   To add an ingredient: add an item to a group in MODES and drop
   a matching transparent SVG/PNG layer into assets/.
   ========================================================== */
"use strict";

/* ---------------------------------------------------------
   1. DATA
   --------------------------------------------------------- */
const ASSETS = "assets/";

// item = { id, name, price (€ extra), file (layer image in assets/) }
const item = (id, name, price, file) => ({ id, name, price, file });

const BOWL_DRESSINGS = [
  item("tahini", "Lemon tahini", 0.5, "layer-tahini.webp"),
  item("pesto", "Basil pesto", 0.7, "layer-pesto.webp"),
  item("balsamic", "Balsamic glaze", 0.5, "layer-balsamic.webp")
];
const BOWL_PROTEINS = [
  item("chicken", "Grilled chicken", 2.5, "layer-chicken.webp"),
  item("salmon", "Salmon", 3.5, "layer-salmon.webp"),
  item("tofu", "Tofu", 2.0, "layer-tofu.webp"),
  item("egg", "Egg", 1.2, "layer-egg.webp")
];
const BOWL_TOPPINGS = [
  item("avocado", "Avocado", 1.5, "layer-avocado.webp"),
  item("tomato", "Cherry tomato", 0.8, "layer-tomato.webp"),
  item("cucumber", "Cucumber", 0.6, "layer-cucumber.webp"),
  item("carrot", "Carrot", 0.6, "layer-carrot.webp"),
  item("chickpeas", "Chickpeas", 0.9, "layer-chickpeas.webp"),
  item("olives", "Olives", 0.8, "layer-olives.webp")
];

// z = stacking order of that group's layers in the preview
const MODES = {
  salad: {
    label: "Salad", basePrice: 5.5, stage: "bowl", noun: "salad",
    groups: [
      { id: "base", label: "Base", type: "single", required: true, z: 10,
        items: [item("spinach", "Spinach", 0, "layer-spinach.webp"), item("rocket", "Rocket", 0.3, "layer-rocket.webp")] },
      { id: "protein", label: "Protein", type: "single", z: 20, items: BOWL_PROTEINS },
      { id: "toppings", label: "Toppings", type: "multi", z: 30, items: BOWL_TOPPINGS },
      { id: "dressing", label: "Dressing", type: "single", z: 40, items: BOWL_DRESSINGS }
    ]
  },
  grain: {
    label: "Grain bowl", basePrice: 6.5, stage: "bowl", noun: "grain bowl",
    groups: [
      { id: "base", label: "Base", type: "single", required: true, z: 10,
        items: [item("quinoa", "Quinoa", 0.5, "layer-quinoa.webp"), item("brownrice", "Brown rice", 0, "layer-brownrice.webp"), item("whiterice", "White rice", 0, "layer-whiterice.webp")] },
      { id: "protein", label: "Protein", type: "single", z: 20, items: BOWL_PROTEINS },
      { id: "toppings", label: "Toppings", type: "multi", z: 30, items: BOWL_TOPPINGS },
      { id: "dressing", label: "Sauce", type: "single", z: 40, items: BOWL_DRESSINGS }
    ]
  },
  acai: {
    label: "Açaí bowl", basePrice: 6.0, stage: "bowl", noun: "açaí bowl",
    groups: [
      { id: "base", label: "Base", type: "single", required: true, z: 10,
        items: [item("acai", "Açaí", 0.5, "layer-acai.webp"), item("pitaya", "Pink pitaya", 0.8, "layer-pitaya.webp")] },
      { id: "fruit", label: "Fruit", type: "multi", z: 30,
        items: [item("banana", "Banana", 0.6, "layer-banana.webp"), item("strawberry", "Strawberry", 0.9, "layer-strawberry.webp"),
                item("blueberry", "Blueberries", 1.0, "layer-blueberry.webp"), item("kiwi", "Kiwi", 0.8, "layer-kiwi.webp")] },
      { id: "crunch", label: "Crunch", type: "multi", z: 31,
        items: [item("granola", "Granola", 0.7, "layer-granola.webp"), item("coconut", "Coconut flakes", 0.6, "layer-coconut.webp"),
                item("chia", "Chia seeds", 0.6, "layer-chia.webp")] },
      { id: "drizzle", label: "Drizzle", type: "single", z: 40,
        items: [item("honey", "Honey", 0.4, "layer-honey.webp"), item("peanutbutter", "Peanut butter", 0.6, "layer-peanutbutter.webp")] }
    ]
  },
  smoothie: {
    label: "Smoothie", basePrice: 4.5, stage: "glass", noun: "smoothie",
    groups: [
      { id: "base", label: "Flavour", type: "single", required: true, z: 10,
        items: [item("sm-strawberry", "Strawberry-banana", 0.5, "layer-smoothie-strawberry.webp"), item("sm-mango", "Mango", 0.5, "layer-smoothie-mango.webp"),
                item("sm-blueberry", "Blueberry", 0.8, "layer-smoothie-blueberry.webp"), item("sm-green", "Green (spinach & pineapple)", 0.6, "layer-smoothie-green.webp")] },
      { id: "boost", label: "Boosters", hint: "blended in, choose any", type: "multi", z: 20,
        items: [item("boost-chia", "Chia", 0.5, "layer-specks-chia.webp"), item("boost-oats", "Oats", 0.5, "layer-specks-oats.webp"), item("boost-pb", "Peanut butter", 0.7, null)] }
    ]
  },
  shake: {
    label: "Shake", basePrice: 5.9, stage: "glass", noun: "shake",
    groups: [
      { id: "base", label: "Flavour", type: "single", required: true, z: 10,
        items: [item("sh-chocolate", "Chocolate", 0.3, "layer-shake-chocolate.webp"), item("sh-banana", "Banana & almond", 0, "layer-shake-banana.webp")] }
    ]
  }
};

// The three big choices on the Build Your Own page
const CATEGORIES = [
  { id: "bowls", label: "Bowls", blurb: "Salads, grain bowls and açaí bowls", typeTitle: "Which kind of bowl?",
    modes: ["salad", "grain", "acai"], art: "set-salmon" },
  { id: "drinks", label: "Drinks", blurb: "Smoothies, juices, shakes and hot drinks", typeTitle: "Which kind of drink?",
    modes: ["smoothie"], art: "berry-bliss" },
  { id: "bites", label: "Bites", blurb: "Toast, energy bites and snacks", typeTitle: "Pick a bite", noBuild: true,
    modes: [], image: "bite-avocado-toast.webp", diet: ["vegetarian","dairy-free","nut-free"] }
];

// Text + picture shown on the "pick a type" cards (art = id of a signature in SIGNATURES)
const TYPE_INFO = {
  salad: { blurb: "Fresh greens, protein and crunchy toppings", art: "sunny-greens" },
  grain: { blurb: "Hearty grains with all your favourites", art: "set-salmon" },
  acai: { blurb: "Thick, frosty and piled high with fruit", art: "pink-sunrise" },
  smoothie: { blurb: "Pick a flavour, add boosters, sip happy", art: "berry-bliss" }
};

// Fixed layers that are always shown behind/in front of the ingredients
const STAGES = {
  bowl: [{ file: "bowl-real.webp", z: 0 }, { file: "bowl-over.webp", z: 90 }],
  glass: [{ file: "glass-bg.webp", z: 0 }, { file: "glass-front.svg", z: 35, cls: "fit-glass" },
          { file: "glass-detail.webp", z: 36, cls: "fit-glass condense" }, { file: "glass-over.webp", z: 90 }]
};

// Ready-made menu items. category: bowls | drinks | bites
// Pictures only (used on the Build "Pick" step); these are no longer menu items
const ART = {
  "sunny-greens": { mode: "salad", picks: ["spinach", "egg", "avocado", "tomato", "cucumber", "tahini"] },
  "pink-sunrise": { mode: "acai", picks: ["pitaya", "banana", "strawberry", "granola", "coconut", "honey"] }
};

const SIGNATURES = [
  { id: "set-chicken", name: "Mediterranean Chicken Quinoa Bowl", category: "bowls", mode: "grain", tag: "Set menu", fixedPrice: 13.9,
    picks: ["quinoa", "rocket", "chicken", "tomato", "cucumber", "chickpeas", "olives", "tahini"],
    set: { main: "Grilled chicken on quinoa and rocket, with cherry tomato, cucumber, chickpeas, olives and a lemon tahini drizzle.", drink: "Cold-pressed orange juice", side: "Date energy bites" },
    diet: ["high-protein", "gluten-free", "dairy-free", "nut-free"] },
  { id: "set-salmon", name: "Teriyaki-Free Salmon Pesto Bowl", category: "bowls", mode: "grain", tag: "Set menu", fixedPrice: 14.9,
    picks: ["brownrice", "spinach", "salmon", "avocado", "cucumber", "carrot", "pesto"],
    set: { main: "Salmon on brown rice with spinach, avocado, cucumber and carrot, finished with basil pesto.", drink: "Green smoothie (spinach and pineapple)", side: "Kiwi and strawberry cup with fresh mint" },
    diet: ["high-protein", "gluten-free"] },
  { id: "set-tofu", name: "Plant-Power Tofu Bowl", category: "bowls", mode: "grain", tag: "Vegan", fixedPrice: 12.9,
    picks: ["quinoa", "spinach", "tofu", "chickpeas", "carrot", "tomato", "avocado", "tahini"],
    set: { main: "Tofu with quinoa, spinach, chickpeas, carrot, cherry tomato and avocado, with a lemon tahini dressing.", drink: "Mango smoothie", side: "Date energy bites" },
    diet: ["high-protein", "vegan", "vegetarian", "gluten-free", "dairy-free", "nut-free"] },
  { id: "set-toast", name: "Avocado Toast Brunch Set", category: "bowls", image: "bite-avocado-toast.webp", tag: "Vegetarian", fixedPrice: 12.5,
    set: { main: "Avocado toast topped with egg, cherry tomato, rocket and a balsamic glaze drizzle.", drink: "Strawberry-banana smoothie", side: "Oats with banana, blueberries, chia seeds and honey" },
    diet: ["vegetarian", "dairy-free", "nut-free"] },
  { id: "set-acai", name: "Superfruit Açaí & Pitaya Bowl Set", category: "bowls", mode: "acai", tag: "Sweet main", fixedPrice: 13.2,
    picks: ["acai:l", "pitaya:r", "granola", "banana", "strawberry", "blueberry", "kiwi", "coconut", "chia", "peanutbutter"],
    set: { main: "Half açaí, half pink pitaya, topped with granola, banana, strawberry, blueberries, kiwi, coconut flakes, chia seeds and a peanut butter drizzle.", drink: "Blueberry smoothie", side: "Cold-pressed orange juice shot" },
    diet: ["vegan", "vegetarian", "dairy-free"] },
  { id: "berry-bliss", name: "Berry Bliss", category: "drinks", drinkType: "smoothies", mode: "smoothie", featured: true,
    blurb: "Blueberry smoothie with chia seeds.",
    picks: ["sm-blueberry", "boost-chia"], diet: ["vegan","vegetarian","gluten-free","dairy-free","nut-free"] },
  { id: "mango-sunshine", name: "Mango Sunshine", category: "drinks", drinkType: "smoothies", mode: "smoothie", featured: false,
    blurb: "Mango smoothie blended with oats.",
    picks: ["sm-mango", "boost-oats"], diet: ["vegan","vegetarian","dairy-free","nut-free"] },
  { id: "green-machine", name: "Green Machine", category: "drinks", drinkType: "smoothies", mode: "smoothie", featured: false,
    blurb: "Spinach and pineapple with peanut butter.",
    picks: ["sm-green", "boost-pb"], diet: ["vegan","vegetarian","gluten-free","dairy-free"] },
  { id: "green-juice", name: "Cold-pressed Green Juice", category: "drinks", drinkType: "juices", tag: "Juice", fixedPrice: 4.2, image: "bite-green-juice.webp", diet: ["vegan", "vegetarian", "gluten-free", "dairy-free", "nut-free"],
    blurb: "Apple, cucumber, celery and lemon. Pressed to order." },
  { id: "carrot-juice", name: "Carrot, Orange & Ginger Juice", category: "drinks", drinkType: "juices", tag: "Juice", fixedPrice: 4.0, image: "bite-carrot-juice.webp", diet: ["vegan", "vegetarian", "gluten-free", "dairy-free", "nut-free"],
    blurb: "Carrot, orange and a little fresh ginger." },
  { id: "orange-shot", name: "Orange Juice Shot", category: "drinks", drinkType: "juices", tag: "Shot", fixedPrice: 2.2, image: "drink-orange-shot.webp", diet: ["vegan", "vegetarian", "gluten-free", "dairy-free", "nut-free"],
    blurb: "A small glass of cold-pressed orange juice." },
  { id: "ginger-shot", name: "Ginger Shot", category: "drinks", drinkType: "juices", tag: "Shot", fixedPrice: 2.5, image: "drink-ginger-shot.webp", diet: ["vegan", "vegetarian", "gluten-free", "dairy-free", "nut-free"],
    blurb: "Fresh ginger, lemon and apple. Strong and fiery." },
  { id: "turmeric-shot", name: "Turmeric Shot", category: "drinks", drinkType: "juices", tag: "Shot", fixedPrice: 2.5, image: "drink-turmeric-shot.webp", diet: ["vegan", "vegetarian", "gluten-free", "dairy-free", "nut-free"],
    blurb: "Turmeric, orange and black pepper." },
  { id: "choc-shake", name: "Chocolate Protein Shake", category: "drinks", drinkType: "shakes", mode: "shake", tag: "Shake", fixedPrice: 6.2,
    blurb: "Cacao, banana and milk with a scoop of protein.", picks: ["sh-chocolate"], diet: ["high-protein", "vegetarian", "gluten-free", "nut-free"] },
  { id: "banana-shake", name: "Banana & Almond Shake", category: "drinks", drinkType: "shakes", mode: "shake", tag: "Shake", fixedPrice: 5.9,
    blurb: "Banana, almond milk and a spoon of almond butter.", picks: ["sh-banana"], diet: ["vegan", "vegetarian", "gluten-free", "dairy-free"] },
  { id: "cafe-con-leche", name: "Café con Leche", category: "drinks", drinkType: "hot", tag: "Hot drink", fixedPrice: 2.6, image: "drink-cafe-con-leche.webp", diet: ["vegetarian", "gluten-free", "nut-free"],
    blurb: "Espresso with steamed milk, the Madrid way." },
  { id: "flat-white", name: "Oat Flat White", category: "drinks", drinkType: "hot", tag: "Hot drink", fixedPrice: 3.2, image: "drink-flat-white.webp", diet: ["vegan", "vegetarian", "dairy-free", "nut-free"],
    blurb: "Double espresso with silky steamed oat milk." },
  { id: "matcha-latte", name: "Matcha Latte", category: "drinks", drinkType: "hot", tag: "Hot drink", fixedPrice: 4.2, image: "drink-matcha-latte.webp", diet: ["vegan", "vegetarian", "dairy-free", "nut-free"],
    blurb: "Ceremonial-grade matcha whisked with oat milk." },
  { id: "turmeric-latte", name: "Golden Turmeric Latte", category: "drinks", drinkType: "hot", tag: "Hot drink", fixedPrice: 4.0, image: "drink-turmeric-latte.webp", diet: ["vegan", "vegetarian", "dairy-free", "nut-free"],
    blurb: "Turmeric, ginger and cinnamon with warm oat milk." },
  { id: "avocado-toast", name: "Avocado Toast", category: "bites", fixedPrice: 6.9, image: "bite-avocado-toast.webp",
    blurb: "Sourdough, smashed avocado, cherry tomato and a soft egg." },
  { id: "orange-juice", name: "Cold-pressed Orange Juice", category: "drinks", drinkType: "juices", tag: "Juice", fixedPrice: 3.8, image: "bite-juice.webp", diet: ["vegan","vegetarian","gluten-free","dairy-free","nut-free"],
    blurb: "Squeezed to order. Nothing added." },
  { id: "apple-juice", name: "Cold-pressed Apple Juice", category: "drinks", drinkType: "juices", tag: "Juice", fixedPrice: 3.8, image: "bite-apple-juice.webp",
    blurb: "Pressed to order from fresh apples. Nothing added.", diet: ["vegan", "vegetarian", "gluten-free", "dairy-free", "nut-free"] },
  { id: "energy-bites", name: "Date Energy Bites", category: "bites", fixedPrice: 3.2, image: "bite-energy-bites.webp", diet: ["vegan","vegetarian","dairy-free","nut-free"],
    blurb: "Dates, oats and cacao. Three per portion." }
];

const DIET_FILTERS = [            // alphabetical
  { id: "dairy-free", label: "Dairy-free" }, { id: "gluten-free", label: "Gluten-free" }, { id: "high-protein", label: "High protein" },
  { id: "nut-free", label: "Nut-free" }, { id: "vegan", label: "Vegan" }, { id: "vegetarian", label: "Vegetarian" }
];
const DIET_LABEL = Object.fromEntries(DIET_FILTERS.map(f => [f.id, f.label]));

const CATEGORY_LABELS = { bowls: "Bowl", drinks: "Drink", bites: "Bite" };

/* ---------------------------------------------------------
   2. HELPERS
   --------------------------------------------------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const euro = n => "€" + n.toFixed(2);

// Handy lookup: item id -> { item, group }
const LOOKUP = {};
Object.values(MODES).forEach(mode => mode.groups.forEach(group =>
  group.items.forEach(it => { LOOKUP[it.id] = { item: it, group }; })));

// Build a DOM element:  el("button", { class: "btn", onclick: fn }, "Text")
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (key.startsWith("on")) node.addEventListener(key.slice(2), val);
    else if (typeof val === "boolean" && key.startsWith("aria-")) node.setAttribute(key, String(val));
    else if (val === true) node.setAttribute(key, "");
    else if (val !== false && val != null) node.setAttribute(key, val);
  }
  children.flat().filter(c => c != null && c !== false).forEach(c => node.append(c instanceof Node ? c : document.createTextNode(c)));
  return node;
}

function priceOf(modeKey, ids) {
  return MODES[modeKey].basePrice + ids.reduce((sum, id) => sum + (LOOKUP[id] ? LOOKUP[id].item.price : 0), 0);
}

function namesOf(ids) {
  return ids.map(id => LOOKUP[id].item.name);
}

// Where each small ingredient sits on its layer (centre of mass, in %). Used to pull toppings toward the middle so they pile up.
const CENTROID = {"layer-avocado.webp":[62.8,26.5],"layer-balsamic.webp":[50.3,51.2],"layer-banana.webp":[59.0,31.4],"layer-blueberry.webp":[67.2,63.5],"layer-boost-pb.webp":[50.1,56.8],"layer-carrot.webp":[35.5,72.7],"layer-chia.webp":[40.6,30.8],"layer-chicken.webp":[49.5,50.5],"layer-chickpeas.webp":[23.0,50.6],"layer-coconut.webp":[28.4,44.6],"layer-cucumber.webp":[64.1,72.7],"layer-egg.webp":[50.6,51.6],"layer-garnish-coconut.webp":[48.9,24.0],"layer-garnish-mint.webp":[66.2,9.1],"layer-granola.webp":[34.0,63.6],"layer-honey.webp":[50.3,51.2],"layer-kiwi.webp":[48.7,70.7],"layer-olives.webp":[36.6,26.7],"layer-peanutbutter.webp":[50.3,51.2],"layer-pesto.webp":[50.3,51.2],"layer-salmon.webp":[51.0,49.8],"layer-strawberry.webp":[70.2,47.9],"layer-tahini.webp":[50.3,51.2],"layer-tofu.webp":[48.9,48.8],"layer-tomato.webp":[76.7,49.1]};

// Boosters change how a smoothie looks, so the liquid is tinted according to the flavour and what is blended in:
// oats make it creamier and paler, peanut butter makes it browner and more muted, chia darkens it a touch (and adds seeds).
function smoothieTint(flavour, ids) {
  const dark = flavour === "sm-blueberry";                 // deep colours show the change more
  let sat = 1.2, con = 1.08, bri = 1, sep = 0, hue = 0;
  if (ids.includes("boost-oats")) { sat *= .85; bri *= dark ? 1.16 : 1.07; sep += .1; }
  if (ids.includes("boost-pb"))   { sat *= .78; bri *= dark ? .9 : .93; sep += .32; hue -= 8; }
  if (ids.includes("boost-chia")) { sat *= .95; bri *= .97; }
  if (sat === 1.2 && bri === 1 && !sep) return "";
  return `drop-shadow(0 .6cqw .9cqw rgba(60, 10, 30, .35)) saturate(${sat.toFixed(2)}) contrast(${con}) brightness(${bri.toFixed(2)}) sepia(${sep.toFixed(2)}) hue-rotate(${hue}deg)`;
}

// Which image layers (and in which order) make up this food?
function layersFor(modeKey, ids) {
  const mode = MODES[modeKey];
  const layers = STAGES[mode.stage].map(l => ({ src: ASSETS + l.file, z: l.z, cls: l.cls }));
  ids.forEach(pick => {
    const [id, side] = pick.split(":");          // "acai:l" = only the left half of that layer (used by the half-and-half set)
    const found = LOOKUP[id];
    if (!found || !found.item.file) return;   // boosters have no picture: they are blended into the drink
    const z = found.group.z, c = CENTROID[found.item.file];
    let cls = "food-" + mode.stage + (side ? " half-" + side : "");
    const layer = { src: ASSETS + found.item.file, z };
    if (mode.stage === "bowl" && c && z >= 20 && z < 40) {
      cls += " l-top pile";                       // toppings: contact shadow + pulled toward the centre so they overlap
      layer.vars = { "--ox": c[0] + "%", "--oy": c[1] + "%", "--dx": ((50 - c[0]) * 0.38).toFixed(1) + "%", "--dy": ((50 - c[1]) * 0.38).toFixed(1) + "%" };
    } else if (mode.stage === "bowl" && z >= 40) cls += " l-sauce";
    layer.cls = cls;
    if (found.group.id === "base" && mode.stage === "glass") layer.filter = smoothieTint(id, ids);
    layers.push(layer);
  });
  return layers;
}

// Draw (or update) a stack of transparent layers inside a container.
// Only the layers that changed are added/removed, so they can animate.
const CONDENSE_AFTER = 2 * 60 * 1000;   // 2 minutes

// Toast and bites sit on a plate; drinks (juice, shots, hot drinks) sit straight on the table
const onPlate = file => !/juice|drink-/.test(file);

function paint(container, layers) {
  const current = container._layers || (container._layers = new Map());
  const wanted = new Set(layers.map(l => l.src));

  layers.forEach(layer => {
    let img = current.get(layer.src);
    if (!img) {
      img = el("img", { src: layer.src, alt: "", draggable: "false", class: layer.cls || "" });
      container.append(img);
      current.set(layer.src, img);
      if ((layer.cls || "").includes("condense")) {
        // The drink slowly gets colder, so droplets only start to form on the glass after 2 minutes (and fade in over the next minute).
        const born = container._born || (container._born = Date.now());
        setTimeout(() => img.classList.add("in"), Math.max(0, CONDENSE_AFTER - (Date.now() - born)));
      } else requestAnimationFrame(() => requestAnimationFrame(() => img.classList.add("in")));
    }
    img.style.zIndex = layer.z;
    img.style.filter = layer.filter || "";
    if (layer.vars) Object.entries(layer.vars).forEach(([k, v]) => img.style.setProperty(k, v));
  });

  current.forEach((img, src) => {
    if (!wanted.has(src)) {
      img.classList.remove("in");
      current.delete(src);
      setTimeout(() => img.remove(), 400);
    }
  });
}

function describe(modeKey, ids) {
  const noun = MODES[modeKey].noun;
  return ids.length ? `${noun} with ${namesOf(ids).join(", ")}` : `Empty ${noun}`;
}

/* ----- bag (saved in the browser so it survives page changes) ----- */
let bag = [];
try { bag = JSON.parse(localStorage.getItem("bowld-bag")) || []; } catch (e) { bag = []; }

function saveBag() {
  try { localStorage.setItem("bowld-bag", JSON.stringify(bag)); } catch (e) { /* storage blocked: keep in memory */ }
  const count = bag.reduce((n, b) => n + b.qty, 0);
  const badge = $("#bag-count");
  badge.textContent = count;
  $(".bag-link").setAttribute("aria-label", `Checkout, ${count} ${count === 1 ? "item" : "items"}`);
  badge.classList.remove("bump");
  void badge.offsetWidth; // restart animation
  badge.classList.add("bump");
}

function addToBag(entry) {
  const key = JSON.stringify([entry.name, entry.mode, entry.picks]);
  const existing = bag.find(b => JSON.stringify([b.name, b.mode, b.picks]) === key);
  if (existing) existing.qty += 1;
  else bag.push({ ...entry, uid: Date.now() + Math.random(), qty: 1 });
  saveBag();
  toast(`${entry.name} added to your bag`);
}

let toastTimer;
function toast(message) {
  const box = $("#toast");
  box.textContent = message;
  box.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove("show"), 2600);
}

// Accessible tabs: arrow keys move between tabs.
function setupTabs(tablist, onSelect) {
  const tabs = () => $$('[role="tab"]', tablist);
  function select(tab, focus) {
    tabs().forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) tab.focus();
    onSelect(tab.dataset.value || tab.dataset.filter);
  }
  tablist.addEventListener("click", e => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) select(tab, false);
  });
  tablist.addEventListener("keydown", e => {
    const list = tabs();
    const i = list.indexOf(document.activeElement);
    if (i < 0) return;
    let next = null;
    if (e.key === "ArrowRight") next = list[(i + 1) % list.length];
    if (e.key === "ArrowLeft") next = list[(i - 1 + list.length) % list.length];
    if (e.key === "Home") next = list[0];
    if (e.key === "End") next = list[list.length - 1];
    if (next) { e.preventDefault(); select(next, true); }
  });
  return { select: value => {
    const tab = tabs().find(t => (t.dataset.value || t.dataset.filter) === value);
    if (tab) select(tab, false);
  } };
}

/* ---------------------------------------------------------
   BIG CATEGORY CARDS (same look on Menu + Build Your Own)
   --------------------------------------------------------- */
function bigChoice(title, blurb, art, onclick, extra = {}) {
  const pic = el("span", { class: "preview" });
  if (art.image) pic.classList.add("bite", ...(onPlate(art.image) ? ["plated"] : []));
  if (art.image) pic.append(el("img", { src: ASSETS + art.image, alt: "", class: "in" }));
  else {
    const sig = SIGNATURES.find(x => x.id === art.sig) || ART[art.sig];
    paint(pic, layersFor(sig.mode, sig.picks));
  }
  return el("button", { class: "big-choice", type: "button", onclick, ...extra },
    pic, el("span", { class: "big-title" }, title), blurb ? el("span", { class: "big-blurb" }, blurb) : null);
}
const categoryArt = c => (c.image ? { image: c.image } : { sig: c.art });

/* ---------------------------------------------------------
   3a. CARDS (used on Menu)
   --------------------------------------------------------- */
// The picture for a menu item: a bite photo, or the stacked layers of a bowl / drink
function sigPreview(sig) {
  const preview = el("div", { class: "preview" });
  if (sig.image) {
    preview.classList.add("bite", ...(onPlate(sig.image) ? ["plated"] : []));
    preview.append(el("img", { src: ASSETS + sig.image, alt: sig.name, class: "in" }));
  } else {
    preview.setAttribute("role", "img");
    preview.setAttribute("aria-label", sig.name);
    paint(preview, layersFor(sig.mode, sig.picks));
  }
  return preview;
}

// A set menu: main + drink + side for one price
function makeSetCard(sig) {
  const preview = sigPreview(sig);
  return el("article", { class: "card set-card" },
    preview,
    el("span", { class: "tag" }, sig.tag),
    el("h3", {}, sig.name),
    el("p", { class: "set-sum" }, "+ " + sig.set.drink, el("br"), "+ " + sig.set.side),
    el("details", { class: "set-details" }, el("summary", {}, "What’s inside"),
      el("p", {}, el("strong", {}, "Main: "), sig.set.main),
      el("p", {}, el("strong", {}, "Drink: "), sig.set.drink),
      el("p", {}, el("strong", {}, "Side: "), sig.set.side)),
    el("p", { class: "diet-line" }, sig.diet.map(d => DIET_LABEL[d]).join(" · ")),
    el("div", { class: "card-foot" }, el("span", { class: "price" }, euro(sig.fixedPrice))),
    el("div", { class: "card-actions" },
      el("button", { class: "btn btn-primary btn-small", type: "button",
        onclick: () => addToBag({ name: sig.name, mode: "set", picks: [], price: sig.fixedPrice, setId: sig.id }) }, "Add to bag")));
}

function makeCard(sig) {
  if (sig.set) return makeSetCard(sig);
  const preview = el("div", { class: "preview" });
  let price;

  if (sig.image) {                       // fixed healthy bites: one picture
    preview.classList.add("bite", ...(onPlate(sig.image) ? ["plated"] : []));
    preview.append(el("img", { src: ASSETS + sig.image, alt: sig.name, class: "in" }));
    price = sig.fixedPrice;
  } else {                               // signatures: stacked layers
    preview.setAttribute("role", "img");
    preview.setAttribute("aria-label", `${sig.name}: ${describe(sig.mode, sig.picks)}`);
    paint(preview, layersFor(sig.mode, sig.picks));
    price = priceOf(sig.mode, sig.picks);
  }

  const actions = el("div", { class: "card-actions" },
    el("button", { class: "btn btn-primary btn-small", type: "button",
      onclick: () => addToBag(sig.image
        ? { name: sig.name, mode: "bite", picks: [], price, image: sig.image }
        : { name: sig.name, mode: sig.mode, picks: sig.picks, price }) }, "Add to bag"));

  if (!sig.image) {
    actions.append(el("button", { class: "btn btn-ghost btn-small", type: "button",
      onclick: () => { builder.load(sig.mode, sig.picks); location.hash = "#build"; } }, "Customize"));
  }

  return el("article", { class: "card" },
    preview,
    el("span", { class: "tag" }, sig.tag || (sig.mode ? MODES[sig.mode].label : CATEGORY_LABELS[sig.category])),
    el("h3", {}, sig.name),
    el("p", {}, sig.blurb),
    el("p", { class: "diet-line" }, (sig.diet || []).map(d => DIET_LABEL[d]).join(" · ")),
    el("div", { class: "card-foot" }, el("span", { class: "price" }, euro(price))),
    actions);
}

/* ---------------------------------------------------------
   3b. MENU
   --------------------------------------------------------- */
function showMenuCategories(focus = false) {
  $("#menu-step-cat").hidden = false;
  $("#menu-step-items").hidden = true;
  if (focus) $("#menu-title").focus();
}

const menuState = { cat: "bowls", filters: new Set(), type: "all" };
const DRINK_TYPES = [{ id: "all", label: "All drinks" }, { id: "smoothies", label: "Smoothies" }, { id: "juices", label: "Juices & shots" }, { id: "shakes", label: "Shakes" }, { id: "hot", label: "Hot drinks" }];

function renderMenuItems() {
  const inCat = SIGNATURES.filter(s => s.category === menuState.cat);
  const isDrinks = menuState.cat === "drinks";
  const order = t => DRINK_TYPES.findIndex(x => x.id === t);
  const all = isDrinks ? inCat.filter(s => menuState.type === "all" || s.drinkType === menuState.type).sort((a, b) => order(a.drinkType) - order(b.drinkType)) : inCat;
  const shown = all.filter(s => [...menuState.filters].every(f => (s.diet || []).includes(f)));
  $("#menu-types").hidden = !isDrinks;
  $$("#menu-types .seg-btn").forEach(c => { const on = c.dataset.t === menuState.type; c.setAttribute("aria-pressed", String(on)); c.classList.toggle("on", on); });
  const grid = $("#menu-grid");
  grid.style.setProperty("--n", Math.min(5, Math.max(3, inCat.length)));
  grid.replaceChildren(...shown.map(makeCard));
  $$("#menu-filters input").forEach(i => { i.checked = menuState.filters.has(i.value); });
  const n = menuState.filters.size, count = $("#filter-count");
  count.hidden = n === 0; count.textContent = n;
  $("#menu-filter-clear").hidden = n === 0;
  $("#filter-done").textContent = `Show ${shown.length} ${shown.length === 1 ? "item" : "items"}`;
  $("#active-filters").replaceChildren(...[...menuState.filters].map(id =>
    el("button", { type: "button", class: "active-pill", "aria-label": `Remove filter ${DIET_LABEL[id]}`, onclick: () => { menuState.filters.delete(id); renderMenuItems(); } }, DIET_LABEL[id] + " ✕")));
  $("#menu-filter-note").textContent = n && !shown.length ? "Nothing here matches all of those filters – try removing one." : "";
}

function openMenuCategory(id) {
  const cat = CATEGORIES.find(c => c.id === id);
  menuState.cat = id;
  menuState.type = "all";
  $("#menu-cat-title").textContent = cat.label;
  renderMenuItems();
  $("#menu-step-cat").hidden = true;
  $("#menu-step-items").hidden = false;
  window.scrollTo(0, 0);
  $("#menu-cat-title").focus();
}

function initMenu() {
  $("#menu-cats").replaceChildren(...CATEGORIES.map(c =>
    bigChoice(c.label, "", categoryArt(c), () => openMenuCategory(c.id))));
  $("#menu-back").addEventListener("click", () => showMenuCategories(true));
  $("#menu-types").replaceChildren(...DRINK_TYPES.map(t =>
    el("button", { class: "seg-btn", type: "button", "data-t": t.id, "aria-pressed": t.id === "all", onclick: () => { menuState.type = t.id; renderMenuItems(); } }, t.label)));
  // dietary filters: a button opens a panel of switches (real checkboxes, so keyboard and screen readers work)
  $("#menu-filters").replaceChildren(...DIET_FILTERS.map(f =>
    el("label", { class: "toggle" },
      el("input", { type: "checkbox", value: f.id, onchange: e => { e.target.checked ? menuState.filters.add(f.id) : menuState.filters.delete(f.id); renderMenuItems(); } }),
      el("span", { class: "switch", "aria-hidden": "true" }), el("span", { class: "toggle-label" }, f.label))));
  const panel = $("#filter-panel"), btn = $("#filter-toggle");
  const setOpen = open => { panel.hidden = !open; btn.setAttribute("aria-expanded", String(open)); };
  btn.addEventListener("click", () => setOpen(panel.hidden));
  $("#filter-done").addEventListener("click", () => { setOpen(false); btn.focus(); });
  document.addEventListener("click", e => { if (!panel.hidden && !e.target.closest(".filter-pop")) setOpen(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { setOpen(false); btn.focus(); } });
  $("#menu-filter-clear").addEventListener("click", () => { menuState.filters.clear(); renderMenuItems(); });
}

/* ---------------------------------------------------------
   3c. BUILD YOUR OWN
   --------------------------------------------------------- */
const builder = (() => {
  const state = { step: "category", cat: "bowls", mode: "salad", picks: { salad: [], grain: [], acai: [], smoothie: [] } };
  let keepStep = false;   // true when "Customize" jumps straight into the builder
  let reached = 0;        // furthest step opened so far (0 category, 1 type, 2 build): the stepper can jump back and forth

  /* ---- the three steps ---- */
  function showStep(step, focus = true) {
    state.step = step;
    reached = Math.max(reached, ["category", "type", "build"].indexOf(step));
    ["category", "type", "build"].forEach(s => { $("#step-" + s).hidden = s !== step; });
    const order = ["category", "type", "build"];
    $$(".stepper li").forEach(li => {
      const i = order.indexOf(li.dataset.step);
      li.classList.toggle("done", i < order.indexOf(step));
      const b = li.querySelector("button");
      b.disabled = i > reached;
      if (li.dataset.step === step) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });
    if (focus) $("#step-" + step + " .step-title, #step-" + step + " .crumb").focus?.();
  }

  function renderCategories() {
    const grid = $("#cat-grid");
    grid.replaceChildren(...CATEGORIES.filter(c => !c.noBuild).map(c =>
      bigChoice(c.label, "", categoryArt(c), () => pickCategory(c.id))));
  }

  function pickCategory(id) {
    state.cat = id;
    const cat = CATEGORIES.find(c => c.id === id);
    $("#type-title").textContent = cat.typeTitle;
    const grid = $("#type-grid");
    grid.style.setProperty("--cols", Math.max(cat.modes.length, 1));
    if (cat.modes.length) {
      grid.replaceChildren(...cat.modes.map(m =>
        bigChoice(MODES[m].label, TYPE_INFO[m].blurb, { sig: TYPE_INFO[m].art }, () => pickType(m))));
    } else {
      // Bites: ready-made for now (a snack builder can go here later)
      grid.replaceChildren(
        ...SIGNATURES.filter(s => s.category === id).map(makeCard),
        el("p", { class: "soon-note" }, "A build-your-own snack option is coming soon."));
    }
    showStep("type");
  }

  function pickType(mode) {
    state.mode = mode;
    const cat = CATEGORIES.find(c => c.modes.includes(mode));
    state.cat = cat.id;
    $("#crumb").textContent = MODES[mode].label;
    renderGroups();
    sync();
    showStep("build");
  }

  function renderGroups() {
    const holder = $("#groups");
    holder.replaceChildren();
    MODES[state.mode].groups.forEach((group, gi) => {
      // included options first, then cheapest to most expensive, then A to Z
      const items = [...group.items].sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
      const options = el("div", { class: "options" });
      items.forEach(it => options.append(
        el("button", { class: "opt", type: "button", "aria-pressed": "false", "data-id": it.id,
          onclick: () => toggle(group, it.id) },
          el("img", { class: "opt-thumb", src: ASSETS + "thumbs/" + it.id + ".webp", alt: "", width: 48, height: 48, loading: "lazy" }),
          el("span", { class: "opt-name" }, it.name),
          el("small", { class: "opt-price" }, it.price ? `+${euro(it.price)}` : "Included"))));
      holder.append(el("fieldset", {},
        el("legend", {}, el("span", { class: "step-no", "aria-hidden": "true" }, String(gi + 1)), group.label,
          el("small", {}, group.hint || (group.type === "single" ? "choose 1" : "choose any"))),
        options));
    });
  }

  function toggle(group, id) {
    const picks = state.picks[state.mode];
    const has = picks.includes(id);
    if (group.type === "single") {
      // remove any other pick from this group first
      group.items.forEach(it => { const i = picks.indexOf(it.id); if (i >= 0) picks.splice(i, 1); });
      if (!has || group.required) picks.push(id);   // required base can be swapped, not removed
    } else if (has) {
      picks.splice(picks.indexOf(id), 1);
    } else {
      picks.push(id);
    }
    sync();
  }

  // Update everything on screen from the current picks
  function sync() {
    const mode = MODES[state.mode];
    const picks = state.picks[state.mode];

    $$(".opt").forEach(btn => btn.setAttribute("aria-pressed", picks.includes(btn.dataset.id)));

    const box = $("#build-preview");
    paint(box, layersFor(state.mode, picks));
    box.setAttribute("aria-label", describe(state.mode, picks));

    $("#live-total").textContent = euro(priceOf(state.mode, picks));

    const done = mode.groups.map(g => g.items.some(it => picks.includes(it.id)));
    const pct = Math.round(done.filter(Boolean).length / mode.groups.length * 100);
    $("#progress-fill").style.width = pct + "%";
    $("#progress-bar").setAttribute("aria-valuenow", pct);
    $("#progress-steps").replaceChildren(...mode.groups.map((g, i) =>
      el("li", { class: done[i] ? "done" : "" }, g.label)));

    const next = mode.groups.find((g, i) => !done[i]);
    $("#build-hint").textContent = !done[0] ? `Pick a ${mode.groups[0].label.toLowerCase()} to start.`
      : next ? `Nice! Next up: ${next.label.toLowerCase()}.` : "Looking delicious – add it to your bag!";
  }

  function reset() {
    state.picks[state.mode] = [];
    sync();
  }

  function addCurrent() {
    const picks = state.picks[state.mode];
    const mode = MODES[state.mode];
    if (!picks.some(id => mode.groups[0].items.some(it => it.id === id))) {
      toast(`Choose a ${mode.groups[0].label.toLowerCase()} first`);
      $(".opt")?.focus();
      return;
    }
    addToBag({ name: `Custom ${mode.noun}`, mode: state.mode, picks: [...picks], price: priceOf(state.mode, picks) });
  }

  // used by "Customize" buttons on cards: jump straight to the builder with picks filled in
  function load(modeKey, picks) {
    state.picks[modeKey] = [...picks];
    keepStep = true;
    pickType(modeKey);
  }

  // Called each time the Build page is opened: start from step 1 unless "Customize" sent us here
  function enter() {
    // keep whatever step and picks the person had; nothing is cleared unless they press "Clear all"
    keepStep = false;
    showStep(state.step, false);
  }

  // "Surprise me": random picks
  function surprise() {
    const picks = [];
    MODES[state.mode].groups.forEach(g => {
      if (g.type === "single") {
        if (g.required || Math.random() < .7) picks.push(g.items[Math.floor(Math.random() * g.items.length)].id);
      } else g.items.forEach(it => { if (Math.random() < .4) picks.push(it.id); });
    });
    state.picks[state.mode] = picks;
    sync();
  }

  function init() {
    renderCategories();
    showStep("category", false);
    $$(".stepper li").forEach(li => li.querySelector("button").addEventListener("click", () => {
      if (li.dataset.step === "type") pickCategory(state.cat);
      else showStep(li.dataset.step);
    }));
    $$("[data-back]").forEach(btn => btn.addEventListener("click", () => showStep(btn.dataset.back)));
    $("#reset-btn").addEventListener("click", reset);
    $("#add-btn").addEventListener("click", addCurrent);
    $("#surprise-btn").addEventListener("click", surprise);
  }

  return { init, load, enter };
})();

/* ---------------------------------------------------------
   3d. CHECKOUT (mockup)
   --------------------------------------------------------- */
function renderSummary() {
  $(".summary-layout").hidden = false;
  $("#confirmation").hidden = true;

  const list = $("#bag-list");
  list.replaceChildren();

  if (!bag.length) {
    list.append(el("div", { class: "empty" },
      el("h2", {}, "Your bag is empty"),
      el("p", {}, "Build something fresh or pick a signature from the menu."),
      el("a", { class: "btn btn-primary", href: "#build" }, "Build Your Own")));
  }

  bag.forEach(b => {
    let thumb = el("div", { class: "preview" });
    const setSig = b.mode === "set" ? SIGNATURES.find(x => x.id === b.setId) : null;
    if (setSig) thumb = sigPreview(setSig);
    else if (b.mode === "bite") thumb.classList.add("bite", ...(onPlate(b.image) ? ["plated"] : []));
    if (setSig) { /* picture already drawn */ }
    else if (b.mode === "bite") thumb.append(el("img", { src: ASSETS + b.image, alt: "", class: "in" }));
    else paint(thumb, layersFor(b.mode, b.picks));

    const details = setSig ? `Set: ${setSig.set.drink} + ${setSig.set.side}` : b.mode === "bite" ? "Healthy bite" : namesOf(b.picks).join(" · ") || "No ingredients";
    const change = n => { b.qty += n; if (b.qty < 1) bag = bag.filter(x => x !== b); saveBag(); renderSummary(); };

    list.append(el("article", { class: "bag-item" },
      thumb,
      el("div", {},
        el("h3", {}, b.name),
        el("p", {}, details),
        el("div", { class: "qty" },
          el("button", { type: "button", "aria-label": `Fewer ${b.name}`, onclick: () => change(-1) }, "−"),
          el("span", { "aria-live": "polite" }, `${b.qty}`),
          el("button", { type: "button", "aria-label": `More ${b.name}`, onclick: () => change(1) }, "+"))),
      el("div", {},
        el("p", { class: "price" }, euro(b.price * b.qty)),
        el("button", { class: "link-btn", type: "button", onclick: () => { bag = bag.filter(x => x !== b); saveBag(); renderSummary(); } }, "Remove"))));
  });

  const total = bag.reduce((s, b) => s + b.price * b.qty, 0);
  $("#sum-subtotal").textContent = euro(total);
  $("#sum-total").textContent = euro(total);
}

function initCheckout() {
  $("#checkout-form").addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#co-name").value.trim();
    const error = $("#co-error");
    error.textContent = "";
    if (!bag.length) { error.textContent = "Your bag is empty."; return; }
    if (!name) { error.textContent = "Please add a name for the order."; $("#co-name").focus(); return; }

    const items = bag.reduce((n, b) => n + b.qty, 0);
    const time = $("#co-time").value.toLowerCase();
    $("#confirm-text").textContent =
      `Thanks, ${name}! Your ${items} ${items === 1 ? "item" : "items"} will be ready ${time}.`;
    bag = [];
    saveBag();
    $("#checkout-form").reset();
    $(".summary-layout").hidden = true;
    $("#confirmation").hidden = false;
    $("#confirm-title").focus();
  });
}


/* ---------------------------------------------------------
   4. ROUTER – one "page" visible at a time, driven by the URL hash
   --------------------------------------------------------- */
const ROUTES = ["home", "menu", "build", "about", "checkout", "contact"];
let firstLoad = true;

function route() {
  const raw = location.hash.slice(1);
  const name = ROUTES.includes(raw) ? raw : "home";
  ROUTES.forEach(r => { $("#view-" + r).hidden = r !== name; });
  $$("[data-route]").forEach(a => {
    if (a.dataset.route === name) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  document.body.classList.toggle("is-home", name === "home");
  document.body.classList.remove("nav-hidden");
  if (name === "checkout") renderSummary();
  if (name === "build") builder.enter();
  if (name === "menu") showMenuCategories();
  window.scrollTo(0, 0);
  if (!firstLoad) $("#view-" + name + " h1").focus();   // move keyboard/screen-reader focus to the new page
  firstLoad = false;
  document.title = (name === "home" ? "BOWL’D" : { menu: "Menu", build: "Build Your Own", about: "About", checkout: "Checkout", contact: "Contact" }[name] + " – BOWL’D");
}

/* ---------------------------------------------------------
   START
   --------------------------------------------------------- */
initMenu();
builder.init();
initCheckout();
$("#contact-form").addEventListener("submit", e => {   // mockup contact form
  e.preventDefault();
  const msg = $("#contact-msg");
  const ok = $("#ct-name").value.trim() && /^\S+@\S+\.\S+$/.test($("#ct-email").value.trim()) && $("#ct-text").value.trim();
  msg.textContent = ok ? "Thanks! Your message has been noted. (Mockup – nothing was sent.)" : "Please fill in your name, a valid email and a message.";
  if (ok) $("#contact-form").reset();
});
$("#news-form").addEventListener("submit", e => {   // mockup newsletter sign-up
  e.preventDefault();
  const ok = /^\S+@\S+\.\S+$/.test($("#news-email").value.trim());
  $("#news-msg").textContent = ok ? "Thanks for signing up! 🌱" : "Please enter a valid email address.";
  if (ok) $("#news-form").reset();
});
saveBag();
window.addEventListener("hashchange", route);
route();

/* Header slides away when scrolling down and returns when scrolling up */
(() => {
  let last = window.scrollY, ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY, diff = y - last;
      if (y < 80) document.body.classList.remove("nav-hidden");
      else if (diff > 6) document.body.classList.add("nav-hidden");
      else if (diff < -6) document.body.classList.remove("nav-hidden");
      last = y; ticking = false;
    });
  }, { passive: true });
  // keyboard users: showing the header when focus lands in it
  document.querySelector(".site-header").addEventListener("focusin", () => document.body.classList.remove("nav-hidden"));
})();


/* ---------------------------------------------------------
   HOME: living picture cards, floating ingredients, confetti
   --------------------------------------------------------- */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Menu card: flips through the ready-made bowls
  const menuArt = $("#home-menu-art");
  const bowls = SIGNATURES.filter(s => s.category === "bowls" && s.picks);
  let bi = 0;
  const showBowl = () => { const s = bowls[bi % bowls.length]; paint(menuArt, layersFor(s.mode, s.picks)); bi++; };
  showBowl();
  if (!reduce) setInterval(() => { if (location.hash === "" || location.hash === "#home") showBowl(); }, 2200);

  // Build card: empty bowl; ingredients drop in one by one while hovered / focused
  const buildArt = $("#home-build-art"), buildCard = $("#home-build-card");
  const demo = ["quinoa", "salmon", "avocado", "cucumber", "carrot", "tomato"].filter(id => LOOKUP[id]);
  let timer = null, n = 0;
  const empty = () => paint(buildArt, layersFor("grain", []));
  empty();
  const start = () => {
    if (timer || reduce) return;
    n = 0;
    timer = setInterval(() => {
      n++; paint(buildArt, layersFor("grain", demo.slice(0, n)));
      if (n >= demo.length) { clearInterval(timer); timer = "done"; }
    }, 380);
  };
  const stop = () => { if (timer && timer !== "done") clearInterval(timer); timer = null; empty(); };
  ["mouseenter", "focus"].forEach(e => buildCard.addEventListener(e, start));
  ["mouseleave", "blur"].forEach(e => buildCard.addEventListener(e, stop));

  // Click: little confetti pop, then go to the page
  $$(".home-card").forEach(a => a.addEventListener("click", e => {
    if (reduce) return;
    e.preventDefault();
    const r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    ["#55632A", "#F6CFD3", "#A9BBA0", "#F2C94C", "#E8896B"].forEach((c, k) => {
      for (let j = 0; j < 4; j++) {
        const a2 = Math.random() * Math.PI * 2, d = 70 + Math.random() * 70;
        const dot = el("span", { class: "confetti", style: `left:${cx}px;top:${cy}px;background:${c};--x:${Math.cos(a2) * d}px;--y:${Math.sin(a2) * d}px` });
        document.body.append(dot); setTimeout(() => dot.remove(), 750);
      }
    });
    setTimeout(() => { location.hash = a.getAttribute("href"); }, 300);
  }));
})();


/* Phone menu button */
(() => {
  const header = $(".site-header"), btn = $("#nav-toggle");
  const set = open => { header.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); };
  btn.addEventListener("click", () => set(!header.classList.contains("open")));
  $$(".main-nav a").forEach(a => a.addEventListener("click", () => set(false)));
  document.addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
})();

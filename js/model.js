// Calculs purs : recettes, menus de la semaine, séance du dimanche, courses, journal, eau, traitements.
// Aucun accès au DOM.
import { INGREDIENTS, UNITS, AISLES } from './data/ingredients.js';
import { COMPONENTS, PHASES } from './data/components.js';
import { RECIPES, PROTEINS } from './data/recipes.js';
import { CHECKS, ANIMAL_RE, TOFU_RE, VEG_RE } from './data/guide.js';
import { weekDays, addDays, diffDays, mondayOf } from './dates.js';

export const SLOTS = [
  { id: 'petitdej', name: 'Petit-déjeuner', short: 'Petit-déj', icon: '☀️' },
  { id: 'dejeuner', name: 'Déjeuner', short: 'Déjeuner', icon: '🍽️' },
  { id: 'collation', name: 'Collation', short: 'Collation', icon: '🍎' },
  { id: 'diner', name: 'Dîner', short: 'Dîner', icon: '🌙' },
];
export const MEAL_SLOTS = ['dejeuner', 'diner'];
export const slotName = id => (SLOTS.find(s => s.id === id) || {}).name || id;

export const MOODS = [
  { v: 3, icon: '😊', name: 'Bien' },
  { v: 2, icon: '😐', name: 'Moyen' },
  { v: 1, icon: '😣', name: 'Pas bien' },
];
export const FEELINGS = [
  { id: 'rassasiee', name: 'Rassasiée' },
  { id: 'faim', name: 'Encore faim' },
  { id: 'pasfini', name: 'Pas fini' },
  { id: 'digestion', name: 'Digestion difficile' },
];
export const feelName = id => (FEELINGS.find(f => f.id === id) || {}).name || id;

/* ---------------- Catalogues ---------------- */

const ING = new Map(INGREDIENTS.map(i => [i.id, i]));
const COMP = new Map(COMPONENTS.map(c => [c.id, c]));
const REC = new Map(RECIPES.map(r => [r.id, r]));
export const ingredient = id => ING.get(id) || null;
export const component = id => COMP.get(id) || null;
export const recipe = id => REC.get(id) || null;
export const recipesOf = type => RECIPES.filter(r => r.type === type);
export { PROTEINS, PHASES, RECIPES, COMPONENTS };

// Tous les ingrédients d'une recette (préparations comprises), pour n portions.
export function recipeIngredients(r, portions = 1) {
  const out = new Map();
  const add = (id, q) => out.set(id, (out.get(id) || 0) + q);
  for (const [cid, f] of r.comps) {
    const c = component(cid);
    if (c) for (const [id, q] of c.ing) add(id, q * f * portions);
  }
  for (const [id, q] of r.fresh) add(id, q * portions);
  return [...out];
}

// Une recette avec du fromage intermédiaire ne se mange pas le soir.
export const lunchOnly = r => recipeIngredients(r).some(([id]) => (ingredient(id) || {}).cheese);
export const isAnimal = r => !!(r && PROTEINS[r.protein] && PROTEINS[r.protein].animal);

/* ---------------- Quantités lisibles ---------------- */

const FRACTIONS = [[0, ''], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']];
export function fraction(x) {
  if (x <= 0) return '0';
  let whole = Math.floor(x);
  const rest = x - whole;
  let best = FRACTIONS[0];
  for (const f of FRACTIONS) if (Math.abs(rest - f[0]) < Math.abs(rest - best[0])) best = f;
  if (best[0] === 1) { whole += 1; best = FRACTIONS[0]; }
  if (whole === 0 && !best[1]) return '¼';
  return whole ? `${whole}${best[1] ? ' ' + best[1] : ''}` : best[1];
}
const roundG = q => (q < 10 ? Math.max(1, Math.round(q)) : q < 100 ? Math.round(q / 5) * 5 : Math.round(q / 10) * 10);

// { qty: '150 g', name: 'Quinoa' }
export function formatLine(id, qty) {
  const ing = ingredient(id);
  if (!ing) return { qty: '', name: id };
  const u = UNITS[ing.unit];
  if (ing.unit === 'g' || ing.unit === 'ml') return { qty: `${roundG(qty)} ${u.label}`, name: ing.name };
  const many = qty > 1.01;
  if (ing.unit === 'pc') return { qty: fraction(qty), name: many && ing.pl ? ing.pl : ing.name };
  return { qty: `${fraction(qty)} ${many && u.plural ? u.plural : u.label}`, name: ing.name };
}

/* ---------------- Semaine : menus ---------------- */

export const weekOf = (state, monday) => state.weeks[monday] || { mode: 'jour', meals: {}, extras: {} };
export const mealKey = (date, slot) => `${date}|${slot}`;
export const mealAt = (state, date, slot) => {
  const w = state.weeks[mondayKey(date)];
  return (w && w.meals[mealKey(date, slot)]) || null;
};
const mondayKey = d => mondayOf(d);

// Recettes de tofu prévues ou notées dans les `days` jours avant `date` (exclu).
export function tofuRecently(state, date, days = 14) {
  const from = addDays(date, -days);
  for (const w of Object.values(state.weeks)) {
    for (const [k, m] of Object.entries(w.meals || {})) {
      const d = k.slice(0, 10);
      if (d >= from && d < date && m.recipeId && (recipe(m.recipeId) || {}).protein === 'tofu') return true;
    }
  }
  const re = new RegExp(`\\b(?:${TOFU_RE})\\b`);
  return state.journal.some(e => e.date >= from && e.date < date && re.test(norm(e.text)));
}

// Remplit les déjeuners et dîners vides de la semaine.
// Règles : une protéine animale par jour (alternée midi/soir), l'autre repas céréale + légumineuse ;
// fromage seulement le midi ; tofu au plus une fois en 14 jours ; pas deux fois la même recette ;
// favoris plus souvent ; en mode batch, on privilégie les recettes qui partagent des préparations.
export function suggestWeek(state, monday, { cantine = [], batch = false } = {}, rng = Math.random) {
  const week = weekOf(state, monday);
  const meals = { ...week.meals };
  const used = new Set(Object.values(meals).map(m => m.recipeId).filter(Boolean));
  const compsUsed = new Map();
  const noteComps = r => r.comps.forEach(([c]) => compsUsed.set(c, (compsUsed.get(c) || 0) + 1));
  for (const m of Object.values(meals)) if (m.recipeId && recipe(m.recipeId)) noteComps(recipe(m.recipeId));
  let tofuDone = false;
  const pool = RECIPES.filter(r => r.type === 'assiette' && !state.hidden.includes(r.id));

  weekDays(monday).forEach((date, i) => {
    if (cantine.includes(i) && !meals[mealKey(date, 'dejeuner')]) meals[mealKey(date, 'dejeuner')] = { cantine: true };
    const lunch = meals[mealKey(date, 'dejeuner')], dinner = meals[mealKey(date, 'diner')];
    const animalOf = m => (m && m.recipeId ? isAnimal(recipe(m.recipeId)) : null);
    // Où mettre la protéine animale ce jour-là ?
    let animalSlot;
    if (animalOf(lunch) === true || animalOf(dinner) === true) animalSlot = null;     // déjà fait
    else if (lunch && lunch.cantine) animalSlot = null;                                 // la cantine s'en charge
    else if (lunch && !dinner) animalSlot = 'diner';
    else if (dinner && !lunch) animalSlot = 'dejeuner';
    else animalSlot = i % 2 === 0 ? 'dejeuner' : 'diner';

    for (const slot of MEAL_SLOTS) {
      const k = mealKey(date, slot);
      if (meals[k]) continue;
      const wantAnimal = slot === animalSlot;
      let cands = pool.filter(r => isAnimal(r) === wantAnimal && (slot === 'dejeuner' || !lunchOnly(r)));
      const allowTofu = !wantAnimal && !tofuDone && !tofuRecently(state, date);
      cands = cands.filter(r => r.protein !== 'tofu' || allowTofu);
      const fresh = cands.filter(r => !used.has(r.id));
      if (fresh.length) cands = fresh;
      if (!cands.length) continue;
      const weight = r => {
        let w = state.favorites.includes(r.id) ? 2 : 1;
        if (r.protein === 'tofu') w *= 0.4;
        if (batch) w *= 1 + r.comps.reduce((s, [c]) => s + (compsUsed.has(c) ? 1 : 0), 0) * 1.5;
        return w;
      };
      const ws = cands.map(weight);
      let x = rng() * ws.reduce((a, b) => a + b, 0);
      let pick = cands[cands.length - 1];
      for (let j = 0; j < cands.length; j++) { x -= ws[j]; if (x < 0) { pick = cands[j]; break; } }
      meals[k] = { recipeId: pick.id };
      used.add(pick.id);
      noteComps(pick);
      if (pick.protein === 'tofu') tofuDone = true;
    }
  });
  return meals;
}

// Rappels sur les menus prévus d'une journée (pour l'onglet Menus).
export function planDayWarnings(state, date) {
  const l = mealAt(state, date, 'dejeuner'), d = mealAt(state, date, 'diner');
  const rl = l && l.recipeId && recipe(l.recipeId), rd = d && d.recipeId && recipe(d.recipeId);
  const out = [];
  if (isAnimal(rl) && isAnimal(rd)) out.push('Deux protéines animales ce jour-là : une seule par jour.');
  if (rd && lunchOnly(rd)) out.push('Fromage au dîner : à garder pour le midi.');
  return out;
}

/* ---------------- Séance du dimanche (batch) et jour J ---------------- */

const portionsOf = (state, f) => f * Math.max(1, state.settings.people || 1);

// Pour chaque repas prévu : préparations faites le dimanche (frigo ou congélateur) ou le jour même.
export function weekPrep(state, monday) {
  const week = weekOf(state, monday);
  const session = addDays(monday, -1);
  const batch = week.mode === 'batch';
  const items = new Map();     // préparations de la séance
  const days = [];
  for (const date of weekDays(monday)) {
    for (const slot of MEAL_SLOTS) {
      const m = week.meals[mealKey(date, slot)];
      if (!m) continue;
      if (m.cantine) { days.push({ date, slot, cantine: true }); continue; }
      const r = recipe(m.recipeId);
      if (!r) continue;
      const today = [], ready = [];
      for (const [cid, f] of r.comps) {
        const c = component(cid);
        if (!c) continue;
        const age = diffDays(session, date);
        let where = 'jour';
        if (batch && !c.fresh) where = age <= c.keeps ? 'frigo' : c.freeze ? 'congel' : 'jour';
        if (where === 'jour') { today.push({ comp: c, portions: portionsOf(state, f) }); continue; }
        ready.push({ comp: c, where });
        const it = items.get(cid) || { comp: c, portions: 0, uses: [], congel: false };
        it.portions += portionsOf(state, f);
        it.uses.push({ date, slot, where });
        if (where === 'congel') it.congel = true;
        items.set(cid, it);
      }
      days.push({ date, slot, recipe: r, today, ready });
    }
  }
  // Extras de la séance (cake, houmous, œufs durs… pour les petits-déjeuners et collations).
  if (batch) {
    for (const [cid, n] of Object.entries(week.extras || {})) {
      const c = component(cid);
      if (!c || !(n > 0)) continue;
      const it = items.get(cid) || { comp: c, portions: 0, uses: [], congel: false };
      it.portions += n;
      it.extra = (it.extra || 0) + n;
      items.set(cid, it);
    }
  }
  const phases = PHASES.map(p => ({ ...p, items: [...items.values()].filter(it => it.comp.phase === p.id) })).filter(p => p.items.length);
  return { session, batch, phases, days, count: items.size };
}

export const scaledComp = (c, portions) => c.ing.map(([id, q]) => [id, q * portions]);

/* ---------------- Liste de courses ---------------- */

function buyLabel(ing, qty) {
  if (ing.pack) return `${Math.max(1, Math.ceil(qty / ing.pack.size - 0.05))} × ${ing.pack.label}`;
  if (ing.unit === 'pc') return String(Math.ceil(qty - 0.01));
  if (ing.unit === 'g' || ing.unit === 'ml') {
    const step = qty < 100 ? 10 : qty < 1000 ? 50 : 100;
    const v = Math.ceil(qty / step) * step;
    return v >= 1000 ? `${String(v / 1000).replace('.', ',')} ${ing.unit === 'g' ? 'kg' : 'l'}` : `${v} ${ing.unit}`;
  }
  if (ing.unit === 'botte' || ing.unit === 'sachet' || ing.unit === 'tranche') {
    const n = Math.ceil(qty - 0.01), u = UNITS[ing.unit];
    return `${n} ${n > 1 ? u.plural : u.label}`;
  }
  return formatLine(ing.id, qty).qty;
}

export function shoppingList(state, monday) {
  const week = weekOf(state, monday);
  const totals = new Map(), uses = new Map();
  const add = (id, q, why) => {
    totals.set(id, (totals.get(id) || 0) + q);
    if (!uses.has(id)) uses.set(id, new Set());
    uses.get(id).add(why);
  };
  for (const [k, m] of Object.entries(week.meals)) {
    const r = m.recipeId && recipe(m.recipeId);
    if (!r) continue;
    for (const [id, q] of recipeIngredients(r, Math.max(1, state.settings.people || 1))) add(id, q, r.name);
  }
  for (const [cid, n] of Object.entries(week.extras || {})) {
    const c = component(cid);
    if (c && n > 0) for (const [id, q] of scaledComp(c, n)) add(id, q, c.name);
  }
  const items = [];
  for (const [id, qty] of totals) {
    const ing = ingredient(id);
    if (!ing) continue;
    const name = ing.unit === 'pc' && Math.ceil(qty - 0.01) > 1 && ing.pl ? ing.pl : ing.name;
    items.push({ id, name, aisle: ing.pantry ? 'placard' : ing.aisle, qty, buy: buyLabel(ing, qty), used: [...uses.get(id)] });
  }
  const order = [...AISLES.map(a => a.id), 'placard'];
  items.sort((a, b) => order.indexOf(a.aisle) - order.indexOf(b.aisle) || a.name.localeCompare(b.name, 'fr'));
  const groups = [];
  for (const it of items) {
    let g = groups[groups.length - 1];
    if (!g || g.aisle !== it.aisle) groups.push(g = { aisle: it.aisle, items: [] });
    g.items.push(it);
  }
  return groups;
}

/* ---------------- Journal ---------------- */

export const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[’']/g, "'");

// Repas deviné d'après l'heure.
export function slotFromTime(time) {
  if (time < '10:30') return 'petitdej';
  if (time < '15:00') return 'dejeuner';
  if (time < '18:30') return 'collation';
  return 'diner';
}

const slotOrder = id => SLOTS.findIndex(s => s.id === id);
export const dayEntries = (state, date) => state.journal
  .filter(e => e.date === date)
  .sort((a, b) => (a.time || '').localeCompare(b.time || '') || slotOrder(a.slot) - slotOrder(b.slot));

const CHECK_RE = CHECKS.map(c => ({ ...c, rx: new RegExp(`\\b(?:${c.re})`) }));
const has = (re, t) => new RegExp(`\\b(?:${re})\\b`).test(t);

// Rappels pour un repas noté (d'après le texte).
export function entryWarnings(e) {
  const t = norm(e.text);
  if (!t) return [];
  return CHECK_RE.filter(c => (!c.slots || c.slots.includes(e.slot)) && c.rx.test(t)).map(c => c.msg);
}

// Rappels pour une journée entière.
export function dayWarnings(state, date) {
  const entries = dayEntries(state, date);
  const out = [];
  const animal = entries.filter(e => MEAL_SLOTS.includes(e.slot) && has(ANIMAL_RE, norm(e.text)));
  if (new Set(animal.map(e => e.slot)).size > 1) out.push('Protéine animale au déjeuner et au dîner : une seule fois par jour.');
  const tofuToday = entries.some(e => has(TOFU_RE, norm(e.text)));
  if (tofuToday && tofuRecently(state, date)) out.push('Tofu : plutôt une fois toutes les 2 à 3 semaines.');
  for (const e of entries) {
    if (!MEAL_SLOTS.includes(e.slot) || !norm(e.text) || (e.photos && e.photos.length)) continue;
    if (!has(VEG_RE, norm(e.text))) out.push(`${slotName(e.slot)} : pense aux légumes (au moins autant que de féculents).`);
  }
  return out;
}

/* ---------------- Eau ---------------- */

export const waterOf = (state, date) => state.water[date] || [];
export const waterTotal = (state, date) => waterOf(state, date).reduce((s, w) => s + (w.ml || 0), 0);
export const liters = ml => `${(Math.round(ml / 50) * 50 / 1000).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })} L`;

/* ---------------- Traitements ---------------- */

export const isActive = (t, date) => t.start <= date && (!t.end || date <= t.end);
export const activeTreatments = (state, date) => state.treatments.filter(t => isActive(t, date));
export const tookOn = (state, t, date) => !!((state.intakes[t.id] || {})[date]);

// Jours pris / jours prévus, de la date de début jusqu'à `until` (inclus, borné à la date de fin).
export function adherence(state, t, until) {
  const end = t.end && t.end < until ? t.end : until;
  if (end < t.start) return { taken: 0, days: 0, missed: [] };
  const missed = [];
  let taken = 0, days = 0;
  for (let d = t.start; d <= end; d = addDays(d, 1)) {
    days++;
    if (tookOn(state, t, d)) taken++; else missed.push(d);
  }
  return { taken, days, missed };
}

/* ---------------- Compte rendu ---------------- */

// Jours du compte rendu, découpés en pages de 7 jours.
export function reportPages(state, from, to) {
  const days = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    days.push({
      date: d,
      slots: Object.fromEntries(SLOTS.map(s => [s.id, dayEntries(state, d).filter(e => e.slot === s.id)])),
      water: waterTotal(state, d),
      treatments: state.treatments.filter(t => isActive(t, d)).map(t => ({ name: t.name, taken: tookOn(state, t, d), time: (state.intakes[t.id] || {})[d] })),
      warnings: [...dayEntries(state, d).flatMap(entryWarnings), ...dayWarnings(state, d)],
    });
  }
  const pages = [];
  for (let i = 0; i < days.length; i += 7) pages.push(days.slice(i, i + 7));
  return pages;
}

// Dates proposées par défaut : les 7 jours avant le rendez-vous (ou les 7 derniers jours).
export function defaultReportRange(state, today) {
  const rdv = state.settings.rdv;
  if (rdv) return { from: addDays(rdv, -7), to: addDays(rdv, -1) };
  return { from: addDays(today, -6), to: today };
}

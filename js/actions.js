// Modifications de l'état. Chaque fonction modifie `state` en place.
import * as M from './model.js';
import { weekDays } from './dates.js';

let counter = 0;
export function newId() {
  counter = (counter + 1) % 1e6;
  return Date.now().toString(36) + counter.toString(36) + Math.random().toString(36).slice(2, 6);
}
const toggleIn = (arr, v) => { const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); return i < 0; };

/* ---------- Journal ---------- */

// Un repas noté : une photo, un texte, ou les deux. Rien d'autre n'est obligatoire.
export function addEntry(state, { date, time, slot, text = '', photos = [], mood = null, feel = [], note = '' }, makeId = newId) {
  if (!date || !time) throw new Error('Date et heure manquantes.');
  if (!String(text).trim() && !photos.length) throw new Error('Écris ce que tu as mangé ou prends une photo.');
  const e = { id: makeId(), date, time, slot: slot || M.slotFromTime(time), text: String(text).trim(), photos: [...photos], mood, feel: [...feel], note: String(note || '').trim() };
  state.journal.push(e);
  return e;
}

export function updateEntry(state, id, patch) {
  const e = state.journal.find(x => x.id === id);
  if (!e) throw new Error('Repas introuvable.');
  const next = { ...e, ...patch };
  if (typeof next.text === 'string') next.text = next.text.trim();
  if (typeof next.note === 'string') next.note = next.note.trim();
  if (!next.text && !(next.photos && next.photos.length)) throw new Error('Écris ce que tu as mangé ou garde au moins une photo.');
  Object.assign(e, next);
  return e;
}

// Renvoie les photos du repas, à effacer du téléphone.
export function removeEntry(state, id) {
  const e = state.journal.find(x => x.id === id);
  state.journal = state.journal.filter(x => x.id !== id);
  return e ? [...(e.photos || [])] : [];
}

export const photosInUse = state => new Set(state.journal.flatMap(e => e.photos || []));

/* ---------- Eau ---------- */

export function addWater(state, date, { ml, name }, time, makeId = newId) {
  const v = Math.round(Number(ml));
  if (!(v > 0 && v <= 3000)) throw new Error('Quantité d\'eau incorrecte.');
  if (!state.water[date]) state.water[date] = [];
  const w = { id: makeId(), ml: v, name: name || '', time };
  state.water[date].push(w);
  return w;
}
export function removeWater(state, date, id) {
  state.water[date] = (state.water[date] || []).filter(w => w.id !== id);
  if (!state.water[date].length) delete state.water[date];
}
export function setContainers(state, list) {
  const clean = list.map(c => ({ id: c.id || newId(), name: String(c.name || '').trim(), ml: Math.round(Number(c.ml)) }))
    .filter(c => c.name && c.ml > 0 && c.ml <= 3000);
  if (!clean.length) throw new Error('Garde au moins un contenant.');
  state.settings.containers = clean;
}

/* ---------- Traitements ---------- */

export function saveTreatment(state, { id, name, start, end, moment, note }) {
  if (!String(name || '').trim()) throw new Error('Donne un nom au traitement.');
  if (!start) throw new Error('Indique la date de début.');
  if (end && end < start) throw new Error('La date de fin est avant le début.');
  const t = { id: id || newId(), name: String(name).trim(), start, end: end || null, moment: moment || '', note: String(note || '').trim() };
  const i = state.treatments.findIndex(x => x.id === t.id);
  if (i >= 0) state.treatments[i] = t; else state.treatments.push(t);
  return t;
}
export function removeTreatment(state, id) {
  state.treatments = state.treatments.filter(t => t.id !== id);
  delete state.intakes[id];
}
export function toggleIntake(state, id, date, time) {
  const m = state.intakes[id] || (state.intakes[id] = {});
  if (m[date]) { delete m[date]; return false; }
  m[date] = time;
  return true;
}

/* ---------- Menus de la semaine ---------- */

function week(state, monday) {
  if (!state.weeks[monday]) state.weeks[monday] = { mode: 'jour', meals: {}, extras: {} };
  const w = state.weeks[monday];
  if (!w.extras) w.extras = {};
  return w;
}
export const setMode = (state, monday, mode) => { week(state, monday).mode = mode === 'batch' ? 'batch' : 'jour'; };
export function setMeal(state, monday, date, slot, value) {
  const w = week(state, monday);
  const k = M.mealKey(date, slot);
  if (value) w.meals[k] = value; else delete w.meals[k];
}
export function suggest(state, monday, opts, rng) {
  const w = week(state, monday);
  const before = Object.keys(w.meals).length;
  w.meals = M.suggestWeek(state, monday, { ...opts, batch: w.mode === 'batch' }, rng);
  return Object.keys(w.meals).length - before;
}
export function clearWeek(state, monday) {
  const days = new Set(weekDays(monday));
  const w = week(state, monday);
  for (const k of Object.keys(w.meals)) if (days.has(k.slice(0, 10))) delete w.meals[k];
  w.extras = {};
  delete state.shopping[monday];
}
export function setExtra(state, monday, compId, portions) {
  const w = week(state, monday);
  if (portions > 0) w.extras[compId] = portions; else delete w.extras[compId];
}

export const toggleFavorite = (state, id) => toggleIn(state.favorites, id);
export const toggleHidden = (state, id) => toggleIn(state.hidden, id);

/* ---------- Courses ---------- */

function shopOf(state, monday) {
  if (!state.shopping[monday]) state.shopping[monday] = { checked: [], extras: [] };
  return state.shopping[monday];
}
export const toggleShopItem = (state, monday, id) => toggleIn(shopOf(state, monday).checked, id);
export function addShopExtra(state, monday, text, makeId = newId) {
  const t = String(text || '').trim();
  if (t) shopOf(state, monday).extras.push({ id: makeId(), text: t, done: false });
}
export function toggleShopExtra(state, monday, id) {
  const x = shopOf(state, monday).extras.find(e => e.id === id);
  if (x) x.done = !x.done;
}
export function removeShopExtra(state, monday, id) {
  const s = shopOf(state, monday);
  s.extras = s.extras.filter(e => e.id !== id);
}

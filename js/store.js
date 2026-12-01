// Persistance locale (localStorage) + sauvegarde/restauration en fichier JSON.
// Version 2 : refonte complète (plan de la nutritionniste). Les données de la version 1 ne sont pas reprises,
// comme convenu avec l'utilisatrice.
export const APP_ID = 'mon-assiette';
export const SCHEMA_VERSION = 2;
const KEY = 'mon-assiette:v2';
const OLD_KEY = 'mon-assiette:v1';

export const DEFAULT_CONTAINERS = [
  { id: 'verre', name: 'Verre', ml: 200 },
  { id: 'verre-cantine', name: 'Verre cantine', ml: 120 },
  { id: 'petite-gourde', name: 'Petite gourde', ml: 250 },
  { id: 'gourde', name: 'Gourde', ml: 750 },
];

export function emptyState() {
  return {
    app: APP_ID,
    version: SCHEMA_VERSION,
    settings: {
      rdv: null,                 // date du prochain rendez-vous (YYYY-MM-DD)
      waterGoal: 1500,           // ml
      containers: DEFAULT_CONTAINERS.map(c => ({ ...c })),
      people: 1,                 // portions cuisinées par repas
    },
    journal: [],     // [{ id, date, time, slot, text, photos: [id], mood: 1|2|3|null, feel: [], note }]
    water: {},       // { 'YYYY-MM-DD': [{ id, ml, name, time }] }
    treatments: [],  // [{ id, name, start, end, moment, note }]
    intakes: {},     // { idTraitement: { 'YYYY-MM-DD': 'HH:MM' } }
    weeks: {},       // { lundi: { mode: 'jour' | 'batch', meals: { 'YYYY-MM-DD|dejeuner': { recipeId } | { cantine: true } } } }
    shopping: {},    // { lundi: { checked: [idIngrédient], extras: [{ id, text, done }] } }
    favorites: [],
    hidden: [],
  };
}

// Lit l'état. `reset` signale qu'une ancienne version a été mise de côté (ses photos sont à effacer).
export function load() {
  let reset = false;
  try {
    if (localStorage.getItem(OLD_KEY) != null) { localStorage.removeItem(OLD_KEY); reset = true; }
    const raw = localStorage.getItem(KEY);
    return { state: raw ? normalize(JSON.parse(raw)) : emptyState(), reset };
  } catch (e) {
    console.error('Lecture impossible', e);
    return { state: emptyState(), reset };
  }
}

export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
}

// Complète un état lu (ou importé) avec les champs apparus depuis.
export function normalize(s) {
  const base = emptyState();
  const out = { ...base, ...s, settings: { ...base.settings, ...(s.settings || {}) } };
  for (const k of Object.keys(base)) {
    if (Array.isArray(base[k]) && !Array.isArray(out[k])) out[k] = base[k];
    if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) && (typeof out[k] !== 'object' || out[k] === null || Array.isArray(out[k]))) out[k] = base[k];
  }
  if (!Array.isArray(out.settings.containers) || !out.settings.containers.length) out.settings.containers = base.settings.containers;
  out.app = APP_ID;
  out.version = SCHEMA_VERSION;
  return out;
}

export function parseBackup(text) {
  let obj;
  try { obj = JSON.parse(text); } catch (e) { throw new Error("Ce fichier n'est pas une sauvegarde lisible."); }
  if (!obj || obj.app !== APP_ID) throw new Error("Ce fichier n'est pas une sauvegarde de Mon Assiette.");
  if (obj.version !== SCHEMA_VERSION) throw new Error(obj.version > SCHEMA_VERSION ? "Cette sauvegarde vient d'une version plus récente de l'appli." : "Cette sauvegarde vient de l'ancienne version de l'appli : elle ne peut pas être reprise.");
  return normalize(obj);
}

export async function requestPersistence() {
  try { if (navigator.storage && navigator.storage.persist) return await navigator.storage.persist(); } catch (e) { /* non supporté */ }
  return false;
}

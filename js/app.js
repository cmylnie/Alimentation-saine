import * as M from './model.js';
import * as A from './actions.js';
import * as S from './store.js';
import * as P from './photos.js';
import { reportHtml } from './report.js';
import { AISLES } from './data/ingredients.js';
import { PLAN, RESTAURANTS, FLOURS, FLOUR_NOTES, NUTRI_TIPS } from './data/guide.js';
import { todayISO, addDays, mondayOf, weekDays, labelDay, labelDayLong, labelWeek, JOURS_COURT, timeOf, iso } from './dates.js';

const APP_VERSION = '2.0.0';

const loaded = S.load();
let state = loaded.state;
if (loaded.reset) P.clearAll();
let view = 'journal';
let day = todayISO();                 // jour affiché dans le Journal
let week = mondayOf(todayISO());      // semaine affichée dans Menus et Batch
let batchTab = 'seance';
let ideasType = 'petitdej';
let installPrompt = null;

const $ = s => document.querySelector(s);
const T = () => todayISO();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const plural = (n, w, p = w + 's') => `${n} ${n > 1 ? p : w}`;
const num = v => { const t = String(v ?? '').replace(',', '.').trim(); if (t === '') return NaN; const n = Number(t); return Number.isFinite(n) ? n : NaN; };
const people = () => Math.max(1, state.settings.people || 1);

/* ================= Enregistrement, annulation, messages ================= */

function commit() {
  if (!S.save(state)) toast('⚠️ Enregistrement impossible : la mémoire du téléphone est pleine ou bloquée.');
  render();
}

function withUndo(message, mutate, after) {
  const snapshot = JSON.stringify(state);
  mutate();
  commit();
  toast(message, 'Annuler', () => { state = S.normalize(JSON.parse(snapshot)); commit(); });
  if (after) setTimeout(after, 8000);
}

let toastTimer = null;
function toast(message, actionLabel, action) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(message)}</span>${actionLabel ? `<button type="button">${esc(actionLabel)}</button>` : ''}`;
  el.classList.remove('hide');
  if (actionLabel) el.querySelector('button').onclick = () => { el.classList.add('hide'); action(); };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hide'), actionLabel ? 7000 : 3000);
}

// Efface les photos qui ne servent plus, une fois passé le délai pour annuler.
const purgeLater = () => setTimeout(() => P.purgeUnused(A.photosInUse(state)), 9000);

/* ================= Feuilles modales ================= */
// Le bouton « retour » d'Android ferme la feuille au lieu de quitter l'appli.

let sheetOpen = false;
function openSheet(html, mount) {
  const sheet = $('#sheet');
  $('#toast').classList.add('hide');
  sheet.innerHTML = html;
  $('#overlay').classList.add('open');
  if (!sheetOpen) { history.pushState({ sheet: true }, ''); sheetOpen = true; }
  sheet.scrollTop = 0;
  if (mount) mount(sheet);
  showPhotos(sheet);
}
function hideSheet() {
  sheetOpen = false;
  $('#overlay').classList.remove('open');
  $('#sheet').innerHTML = '';
}
function closeSheet() {
  if (!sheetOpen) return;
  hideSheet();
  if (history.state && history.state.sheet) history.back();
}
window.addEventListener('popstate', () => { if (printOpen) closePrint(); else if (sheetOpen) hideSheet(); });
$('#overlay').addEventListener('click', e => { if (e.target.id === 'overlay') closeSheet(); });

const btnRow = (submit = 'Enregistrer', cancel = 'Annuler') =>
  `<p class="error"></p><div class="btn-row"><button type="button" class="btn btn-secondary" data-cancel>${cancel}</button><button class="btn btn-primary">${submit}</button></div>`;

function bindForm(root, onSubmit) {
  const form = root.querySelector('form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const err = form.querySelector('.error');
    if (err) err.textContent = '';
    try { onSubmit(form); } catch (ex) { if (err) err.textContent = ex.message; else toast(ex.message); }
  });
  const cancel = form.querySelector('[data-cancel]');
  if (cancel) cancel.onclick = () => closeSheet();
  return form;
}

// Les photos sont lues dans la mémoire du téléphone après l'affichage.
function showPhotos(root) {
  root.querySelectorAll('img[data-photo]').forEach(async img => {
    const u = await P.photoURL(img.dataset.photo);
    if (u) img.src = u; else img.classList.add('missing');
  });
}

/* ================= Rendu général ================= */

const TITLES = { journal: 'Journal', menus: 'Menus', batch: 'Batch du dimanche', reperes: 'Repères', reglages: 'Réglages' };

function render() {
  $('#todayLabel').textContent = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  $('#pageTitle').textContent = TITLES[view];
  document.querySelectorAll('#tabbar .tab').forEach(b => b.classList.toggle('on', b.dataset.tab === view));
  const html = { journal: viewJournal, menus: viewMenus, batch: viewBatch, reperes: viewReperes, reglages: viewReglages }[view]();
  $('#view').innerHTML = html;
  const mount = { journal: mountJournal, batch: mountBatch, reglages: mountReglages }[view];
  if (mount) mount($('#view'));
  showPhotos($('#view'));
}

function go(v) { view = v; window.scrollTo(0, 0); render(); }
document.querySelectorAll('#tabbar .tab').forEach(b => { b.onclick = () => go(b.dataset.tab); });
$('#settingsBtn').onclick = () => go('reglages');

// Toutes les zones cliquables portent data-act="action" (et éventuellement data-id).
const ACTIONS = {};
function dispatch(ev) {
  const el = ev.target.closest('[data-act]');
  if (!el || !ACTIONS[el.dataset.act]) return;
  if (el.tagName !== 'INPUT') ev.preventDefault();
  ev.stopPropagation();
  ACTIONS[el.dataset.act](el.dataset.id, el);
}
$('#view').addEventListener('click', dispatch);
$('#sheet').addEventListener('click', dispatch);

const pager = (label, sub, act, canNext = true) => `
  <div class="pager">
    <button data-act="${act}" data-id="-1" aria-label="Précédent">‹</button>
    <div class="lab"><b>${label}</b><span>${sub}</span></div>
    <button data-act="${act}" data-id="1" aria-label="Suivant" ${canNext ? '' : 'disabled'}>›</button>
  </div>`;

/* ================= Journal ================= */

const moodIcon = v => (M.MOODS.find(m => m.v === v) || {}).icon || '';

function viewJournal() {
  const today = T();
  const isToday = day === today;
  let h = pager(isToday ? "Aujourd'hui" : day === addDays(today, -1) ? 'Hier' : cap(labelDay(day)), isToday ? cap(labelDayLong(day)) : '', 'jday', day < today);
  for (const t of M.activeTreatments(state, day)) {
    const took = (state.intakes[t.id] || {})[day];
    h += `<div class="treat ${took ? 'on' : ''}">
      <div class="main"><b>💊 ${esc(t.name)}</b><span>${took ? `Pris${took !== '—' ? ` à ${esc(took)}` : ''}` : t.moment ? `À prendre : ${esc(t.moment)}` : "À prendre aujourd'hui"}</span></div>
      <button class="btn ${took ? 'btn-secondary' : 'btn-primary'}" data-act="intake" data-id="${t.id}">${took ? 'Annuler' : 'Pris ✓'}</button>
    </div>`;
  }
  h += `<div class="lead-actions">
    <label class="btn btn-primary big">📷 Photo<input type="file" accept="image/*" class="hide" id="photoIn"></label>
    <button class="btn btn-secondary big" data-act="note">✎ Noter</button>
  </div>`;
  const entries = M.dayEntries(state, day);
  if (!entries.length) {
    h += `<p class="empty">Rien de noté ${isToday ? "aujourd'hui" : 'ce jour-là'}. Une photo ou quelques mots suffisent : le repas est deviné d'après l'heure.</p>`;
  }
  for (const e of entries) h += entryCard(e);
  const dw = M.dayWarnings(state, day);
  if (dw.length) h += `<div class="hints">${dw.map(w => `<p>💡 ${esc(w)}</p>`).join('')}</div>`;
  h += waterCard();
  return h + '<div style="height:12px"></div>';
}

function entryCard(e) {
  const warn = M.entryWarnings(e);
  const feel = (e.feel || []).map(f => `<span class="badge">${esc(M.feelName(f))}</span>`).join('');
  return `<div class="card entry" data-act="editentry" data-id="${e.id}">
    <div class="entry-top"><span class="eslot">${M.SLOTS.find(s => s.id === e.slot).icon} ${esc(M.slotName(e.slot))}</span><span class="time">${esc(e.time)}</span></div>
    ${e.photos.length ? `<div class="thumbs">${e.photos.map(p => `<img data-photo="${p}" alt="Photo du repas">`).join('')}</div>` : ''}
    ${e.text ? `<p class="txt">${esc(e.text)}</p>` : ''}
    ${e.mood || feel || e.note ? `<p class="feel">${moodIcon(e.mood)} ${feel} ${e.note ? `<span class="note">« ${esc(e.note)} »</span>` : ''}</p>` : '<p class="feel muted small">Touche pour ajouter ton ressenti</p>'}
    ${warn.length ? `<div class="hints in">${warn.map(w => `<p>💡 ${esc(w)}</p>`).join('')}</div>` : ''}
  </div>`;
}

function waterCard() {
  const total = M.waterTotal(state, day);
  const goal = state.settings.waterGoal || 1500;
  const pct = Math.min(100, Math.round(total / goal * 100));
  const list = M.waterOf(state, day);
  return `<div class="section-title">💧 Eau <span class="muted">repère ${M.liters(goal)}, hors thé, tisane, café</span></div>
  <div class="section"><div class="card">
    <div class="water-top"><b>${M.liters(total)}</b><span>${total >= goal ? 'Repère atteint ✓' : `encore ${M.liters(goal - total)}`}</span></div>
    <div class="track"><div class="fill ${total >= goal ? '' : 'mid'}" style="width:${pct}%"></div></div>
    <div class="water-btns">${state.settings.containers.map(c => `<button class="chip" data-act="water" data-id="${c.id}">+ ${esc(c.name)} <small>${c.ml / 10} cl</small></button>`).join('')}
      <button class="chip" data-act="waterother">+ Autre</button></div>
    ${list.length ? `<p class="small muted water-list">${list.map(w => `<span>${w.time ? esc(w.time) + ' · ' : ''}${w.ml / 10} cl <button class="x" data-act="unwater" data-id="${w.id}" aria-label="Retirer">×</button></span>`).join('')}</p>` : ''}
  </div></div>`;
}

function mountJournal(root) {
  const inp = root.querySelector('#photoIn');
  if (inp) inp.onchange = () => { const f = inp.files[0]; inp.value = ''; if (f) addPhoto(f); };
}

// Photo d'abord : l'heure est celle de la photo (ou maintenant), le repas est deviné.
async function addPhoto(file) {
  const pid = 'ph-' + A.newId();
  try { await P.savePhoto(file, pid); } catch (ex) { toast('Photo non enregistrée : la mémoire du téléphone est peut-être pleine.'); return; }
  const now = new Date();
  const shot = file.lastModified ? new Date(file.lastModified) : now;
  const when = shot <= now && now - shot < 3 * 86400000 ? shot : now;
  // Le jour de la photo si elle est récente ; sinon le jour affiché.
  const date = day === T() || iso(when) === day ? iso(when) : day;
  const time = date === iso(when) ? timeOf(when) : '12:00';
  const e = A.addEntry(state, { date, time, slot: M.slotFromTime(time), photos: [pid] });
  day = date;
  commit();
  toast(`${M.slotName(e.slot)} ${e.time} : photo gardée.`, 'Ressenti, détails', () => entrySheet(e.id));
}

ACTIONS.jday = d => { const next = addDays(day, Number(d)); if (next <= T()) { day = next; render(); } };
ACTIONS.intake = id => { A.toggleIntake(state, id, day, day === T() ? timeOf() : '—'); commit(); };
ACTIONS.water = id => {
  const c = state.settings.containers.find(x => x.id === id);
  if (!c) return;
  A.addWater(state, day, c, day === T() ? timeOf() : '');
  commit();
};
ACTIONS.unwater = id => { A.removeWater(state, day, id); commit(); };
ACTIONS.waterother = () => {
  openSheet(`<form><h2>Autre quantité d'eau</h2>
    <div class="field"><label>Quantité (cl)</label><input name="cl" inputmode="decimal" placeholder="Ex. : 33" required></div>
    ${btnRow('Ajouter')}</form>`, root => {
    root.querySelector('input').focus();
    bindForm(root, f => {
      const cl = num(f.elements.cl.value);
      if (!(cl > 0)) throw new Error('Indique une quantité en centilitres.');
      A.addWater(state, day, { ml: cl * 10, name: 'Autre' }, day === T() ? timeOf() : '');
      closeSheet(); commit();
    });
  });
};

ACTIONS.note = () => entrySheet(null);
ACTIONS.editentry = id => entrySheet(id);

// Noter un repas, ou compléter / modifier un repas noté.
function entrySheet(id) {
  const e = id ? state.journal.find(x => x.id === id) : null;
  if (id && !e) return;
  const now = timeOf();
  const draft = e ? JSON.parse(JSON.stringify(e)) : { date: day, time: day === T() ? now : '12:00', slot: M.slotFromTime(day === T() ? now : '12:00'), text: '', photos: [], mood: null, feel: [], note: '' };
  const html = `<form><h2>${e ? 'Mon repas' : 'Noter un repas'}</h2>
    <div class="seg">${M.SLOTS.map(s => `<label><input type="radio" name="slot" value="${s.id}" ${s.id === draft.slot ? 'checked' : ''}>${s.short}</label>`).join('')}</div>
    <div class="row2">
      <div class="field"><label>Jour</label><input type="date" name="date" value="${draft.date}" max="${T()}"></div>
      <div class="field"><label>Heure</label><input type="time" name="time" value="${draft.time}"></div>
    </div>
    <div class="photo-row">${draft.photos.map(p => `<div class="ph"><img data-photo="${p}" alt=""><button type="button" class="x" data-rmphoto="${p}" aria-label="Retirer la photo">×</button></div>`).join('')}
      <label class="ph add">📷<input type="file" accept="image/*" class="hide" id="sheetPhoto"></label></div>
    <div class="field"><label>Ce que j'ai mangé</label><textarea name="text" rows="3" placeholder="Comme tu parles : « lentilles, carottes, yaourt »">${esc(draft.text)}</textarea>
      <p class="hint">Une photo OU quelques mots suffisent.</p></div>
    <p class="label">Après ce repas</p>
    <div class="moods">${M.MOODS.map(m => `<button type="button" class="mood ${draft.mood === m.v ? 'on' : ''}" data-mood="${m.v}" aria-label="${m.name}">${m.icon}<small>${m.name}</small></button>`).join('')}</div>
    <div class="chips" style="padding:10px 0 12px">${M.FEELINGS.map(f => `<button type="button" class="chip ${draft.feel.includes(f.id) ? 'on' : ''}" data-feel="${f.id}">${f.name}</button>`).join('')}</div>
    <div class="field"><label>Petite note (facultatif)</label><input name="note" value="${esc(draft.note)}" placeholder="Ex. : mangé vite, ballonnée…"></div>
    ${btnRow(e ? 'Enregistrer' : 'Ajouter')}
    ${e ? `<button type="button" class="btn btn-danger" style="margin-top:10px" data-act="delentry" data-id="${e.id}">Supprimer ce repas</button>` : ''}
  </form>`;
  openSheet(html, root => {
    const f = root.querySelector('form');
    // L'heure change le repas proposé tant que tu ne l'as pas choisi toi-même.
    let slotTouched = !!e;
    root.querySelectorAll('[name=slot]').forEach(r => { r.onchange = () => { slotTouched = true; }; });
    f.elements.time.onchange = () => {
      if (slotTouched) return;
      const s = M.slotFromTime(f.elements.time.value || now);
      root.querySelector(`[name=slot][value=${s}]`).checked = true;
    };
    root.querySelectorAll('[data-mood]').forEach(b => {
      b.onclick = () => {
        const v = Number(b.dataset.mood);
        draft.mood = draft.mood === v ? null : v;
        root.querySelectorAll('[data-mood]').forEach(x => x.classList.toggle('on', Number(x.dataset.mood) === draft.mood));
      };
    });
    root.querySelectorAll('[data-feel]').forEach(b => {
      b.onclick = () => {
        const i = draft.feel.indexOf(b.dataset.feel);
        if (i >= 0) draft.feel.splice(i, 1); else draft.feel.push(b.dataset.feel);
        b.classList.toggle('on', i < 0);
      };
    });
    root.querySelectorAll('[data-rmphoto]').forEach(b => {
      b.onclick = () => { draft.photos = draft.photos.filter(p => p !== b.dataset.rmphoto); b.parentElement.remove(); };
    });
    const pin = root.querySelector('#sheetPhoto');
    pin.onchange = async () => {
      const file = pin.files[0];
      pin.value = '';
      if (!file) return;
      const pid = 'ph-' + A.newId();
      try { await P.savePhoto(file, pid); } catch (ex) { toast('Photo non enregistrée.'); return; }
      draft.photos.push(pid);
      const div = document.createElement('div');
      div.className = 'ph';
      div.innerHTML = `<img data-photo="${pid}" alt="">`;
      pin.parentElement.before(div);
      showPhotos(div);
    };
    bindForm(root, form => {
      const data = {
        date: form.elements.date.value || draft.date, time: form.elements.time.value || draft.time,
        slot: form.querySelector('[name=slot]:checked').value, text: form.elements.text.value,
        photos: draft.photos, mood: draft.mood, feel: draft.feel, note: form.elements.note.value,
      };
      if (data.date > T()) throw new Error("Ce jour n'est pas encore arrivé.");
      if (e) A.updateEntry(state, e.id, data); else A.addEntry(state, data);
      day = data.date;
      closeSheet(); commit();
      purgeLater();
    });
  });
}

ACTIONS.delentry = id => {
  closeSheet();
  withUndo('Repas supprimé.', () => A.removeEntry(state, id), () => P.purgeUnused(A.photosInUse(state)));
};

/* ================= Menus ================= */

function weekLabel(monday) {
  const cur = mondayOf(T());
  if (monday === cur) return 'Cette semaine';
  if (monday === addDays(cur, 7)) return 'La semaine prochaine';
  if (monday === addDays(cur, -7)) return 'La semaine dernière';
  return 'Semaine';
}
ACTIONS.week = d => { week = addDays(week, 7 * Number(d)); render(); };

const protBadge = r => `<span class="badge prot-${r.protein}">${M.PROTEINS[r.protein].icon} ${esc(M.PROTEINS[r.protein].name)}</span>`;

function viewMenus() {
  const w = M.weekOf(state, week);
  const planned = Object.keys(w.meals).length;
  let h = pager(weekLabel(week), labelWeek(week), 'week');
  h += `<div class="section" style="margin-top:12px"><div class="seg" style="margin:0">
      <label data-act="mode" data-id="jour"><input type="radio" name="mode" value="jour" ${w.mode !== 'batch' ? 'checked' : ''}>Au jour le jour</label>
      <label data-act="mode" data-id="batch"><input type="radio" name="mode" value="batch" ${w.mode === 'batch' ? 'checked' : ''}>Batch du dimanche</label>
    </div>
    <p class="small muted" style="margin:6px 2px 0">${w.mode === 'batch' ? "Tu prépares le dimanche ce qui peut l'être : l'onglet Batch te donne le déroulé et les courses." : 'Tu cuisines chaque jour. Les menus restent des idées : seul le journal compte ce que tu manges.'}</p></div>`;
  h += `<div class="lead-actions"><button class="btn btn-primary" data-act="suggest">✨ ${planned ? 'Compléter la semaine' : 'Me proposer des menus'}</button>
    ${planned ? '<button class="btn btn-secondary" style="flex:0 0 auto;width:auto;padding:11px 14px" data-act="clearweek">Vider</button>' : ''}</div>`;
  for (const date of weekDays(week)) {
    const warns = M.planDayWarnings(state, date);
    h += `<div class="card day ${date === T() ? 'today' : ''}"><div class="day-top"><h3>${date === T() ? "Aujourd'hui · " : ''}${esc(cap(labelDay(date)))}</h3></div>`;
    for (const slot of M.MEAL_SLOTS) {
      const m = M.mealAt(state, date, slot);
      const r = m && m.recipeId && M.recipe(m.recipeId);
      h += `<div class="meal" data-act="meal" data-id="${date}|${slot}">
        <span class="slotname">${slot === 'dejeuner' ? 'Midi' : 'Soir'}</span>
        ${m && m.cantine ? '<span class="em">🏢</span><div class="main"><p class="t">Cantine</p><p class="s">Rien à préparer</p></div>'
          : r ? `<span class="em">${r.emoji}</span><div class="main"><p class="t">${esc(r.name)}</p><p class="s">${protBadge(r)}</p></div>`
          : '<span class="em muted">＋</span><div class="main"><p class="t muted">Choisir</p></div>'}
      </div>`;
    }
    if (warns.length) h += `<div class="hints in">${warns.map(x => `<p>💡 ${esc(x)}</p>`).join('')}</div>`;
    h += '</div>';
  }
  const types = [['petitdej', 'Petits-déj'], ['collation', 'Collations'], ['dessert', 'Desserts'], ['assiette', 'Assiettes']];
  h += `<div class="section-title">Idées</div>
    <div class="chips scroll">${types.map(([t, n]) => `<button class="chip ${ideasType === t ? 'on' : ''}" data-act="ideas" data-id="${t}">${n}</button>`).join('')}</div>
    <div class="section" style="margin-top:8px"><div class="card" style="padding:0 14px">${M.recipesOf(ideasType).filter(r => !state.hidden.includes(r.id)).map(r => recRow(r)).join('')}</div></div>
    <div style="height:12px"></div>`;
  return h;
}

function recRow(r, act = 'recipe', extra = '') {
  const sub = [r.type === 'assiette' ? `${M.PROTEINS[r.protein].icon} ${M.PROTEINS[r.protein].name}` : '', M.lunchOnly(r) && r.type === 'assiette' ? 'midi seulement' : '', r.src === 'nutri' ? 'Recette de la nutritionniste' : ''].filter(Boolean).join(' · ');
  return `<div class="rec" data-act="${act}" data-id="${r.id}${extra}"><span class="em">${r.emoji}</span>
    <div class="main"><p class="t">${state.favorites.includes(r.id) ? '♥ ' : ''}${esc(r.name)}</p>${sub ? `<p class="s">${esc(sub)}</p>` : ''}</div></div>`;
}

ACTIONS.ideas = t => { ideasType = t; render(); };
ACTIONS.mode = m => { A.setMode(state, week, m); commit(); };
ACTIONS.clearweek = () => withUndo('Semaine vidée.', () => A.clearWeek(state, week));

ACTIONS.suggest = () => {
  const w = M.weekOf(state, week);
  const cantine = weekDays(week).map((d, i) => ((M.mealAt(state, d, 'dejeuner') || {}).cantine ? i : -1)).filter(i => i >= 0);
  openSheet(`<form><h2>Me proposer des menus</h2>
    <p class="intro">Je remplis seulement les repas vides : une protéine animale par jour (midi ou soir), l'autre repas céréale + légumineuse, du fromage seulement le midi, du tofu de temps en temps.${w.mode === 'batch' ? ' En batch, je privilégie des plats qui partagent les mêmes préparations.' : ''}</p>
    <p class="label">Déjeuner à la cantine</p>
    <div class="day-chips">${JOURS_COURT.map((j, i) => `<button type="button" class="chip ${cantine.includes(i) ? 'on' : ''}" data-cday="${i}">${j}</button>`).join('')}</div>
    <p class="small muted" style="margin:8px 0 0">Les jours de cantine, le soir est végétal. Si tu n'as eu ni poisson ni œufs à la cantine, tu peux le changer.</p>
    ${btnRow('Proposer')}</form>`, root => {
    root.querySelectorAll('[data-cday]').forEach(b => { b.onclick = () => b.classList.toggle('on'); });
    bindForm(root, () => {
      const days = [...root.querySelectorAll('[data-cday].on')].map(b => Number(b.dataset.cday));
      const n = A.suggest(state, week, { cantine: days });
      closeSheet(); commit();
      toast(n ? `${plural(n, 'repas ajouté', 'repas ajoutés')}. Touche un repas pour le changer.` : 'Tous les repas sont déjà choisis.');
    });
  });
};

// Un repas de la semaine : voir la recette, changer, cantine, retirer.
ACTIONS.meal = v => {
  const [date, slot] = v.split('|');
  const m = M.mealAt(state, date, slot);
  if (m && m.recipeId) { recipeSheet(m.recipeId, { date, slot }); return; }
  pickMeal(date, slot);
};

function pickMeal(date, slot) {
  let filter = 'tout';
  const draw = root => {
    const list = M.recipesOf('assiette').filter(r => !state.hidden.includes(r.id) && (slot === 'dejeuner' || !M.lunchOnly(r)))
      .filter(r => filter === 'tout' || (filter === 'animal' ? M.isAnimal(r) : !M.isAnimal(r)))
      .sort((a, b) => (state.favorites.includes(b.id) - state.favorites.includes(a.id)) || a.name.localeCompare(b.name, 'fr'));
    root.querySelector('.pick-list').innerHTML = list.map(r => recRow(r, 'pickmeal', `|${date}|${slot}`)).join('');
    root.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', b.dataset.f === filter));
  };
  const other = M.mealAt(state, date, slot === 'dejeuner' ? 'diner' : 'dejeuner');
  const otherR = other && other.recipeId && M.recipe(other.recipeId);
  const hint = otherR ? (M.isAnimal(otherR) ? "Protéine animale déjà prévue à l'autre repas : plutôt une assiette végétale." : 'Pas encore de protéine animale ce jour-là.') : '';
  openSheet(`<h2>${esc(cap(labelDay(date)))} · ${slot === 'dejeuner' ? 'midi' : 'soir'}</h2>
    ${hint ? `<p class="intro">${esc(hint)}</p>` : ''}
    <div class="btn-row" style="margin:0 0 12px"><button class="btn btn-secondary" data-act="setcantine" data-id="${date}|${slot}">🏢 Cantine</button>${M.mealAt(state, date, slot) ? `<button class="btn btn-danger" data-act="clearmeal" data-id="${date}|${slot}">Vider</button>` : ''}</div>
    <div class="chips" style="padding:0 0 6px"><button class="chip" data-f="tout">Tout</button><button class="chip" data-f="animal">🐟🥚 Poisson ou œufs</button><button class="chip" data-f="vegetal">🌾 Végétal</button></div>
    <div class="pick-list"></div>`, root => {
    root.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => { filter = b.dataset.f; draw(root); }; });
    draw(root);
  });
}
ACTIONS.pickmeal = v => {
  const [id, date, slot] = v.split('|');
  A.setMeal(state, mondayOf(date), date, slot, { recipeId: id });
  closeSheet(); commit();
};
ACTIONS.setcantine = v => { const [date, slot] = v.split('|'); A.setMeal(state, mondayOf(date), date, slot, { cantine: true }); closeSheet(); commit(); };
ACTIONS.clearmeal = v => { const [date, slot] = v.split('|'); A.setMeal(state, mondayOf(date), date, slot, null); closeSheet(); commit(); };
ACTIONS.changemeal = v => { const [date, slot] = v.split('|'); pickMeal(date, slot); };
ACTIONS.recipe = id => recipeSheet(id);

// Fiche recette. Avec `at`, c'est un repas prévu : on montre ce qui est prêt depuis dimanche.
let sheetPortions = 1;
function recipeSheet(id, at = null, keep = false) {
  const r = M.recipe(id);
  if (!r) return;
  if (!keep) sheetPortions = people();
  const prep = at ? M.weekPrep(state, mondayOf(at.date)).days.find(d => d.date === at.date && d.slot === at.slot) : null;
  const ready = prep ? prep.ready : [];
  const lines = M.recipeIngredients(r, sheetPortions).map(([iid, q]) => {
    const l = M.formatLine(iid, q);
    return `<li><span class="q">${esc(l.qty)}</span><span>${esc(l.name)}</span></li>`;
  }).join('');
  const readyIds = new Set(ready.map(x => x.comp.id));
  const compSteps = r.comps.map(([cid]) => M.component(cid)).filter(c => c && !readyIds.has(c.id));
  let h = `<div class="r-head"><span class="em">${r.emoji}</span><div><h2>${esc(r.name)}</h2>
      <p class="s">${r.type === 'assiette' ? protBadge(r) : ''} ${M.lunchOnly(r) && r.type === 'assiette' ? '<span class="badge gold">Midi seulement (fromage)</span>' : ''}</p></div></div>`;
  if (at) h += `<p class="small muted" style="margin:-4px 0 10px">${esc(cap(labelDay(at.date)))}, ${at.slot === 'dejeuner' ? 'midi' : 'soir'}</p>`;
  if (r.note) h += `<p class="small" style="margin:0 0 10px">ℹ️ ${esc(r.note)}</p>`;
  h += `<div class="stepper-row"><span class="lbl">Ingrédients pour</span>
      <div class="stepper"><button data-act="rportions" data-id="-1">−</button><b>${sheetPortions}</b><button data-act="rportions" data-id="1">+</button></div></div>
    <ul class="ings">${lines}</ul>`;
  if (ready.length) {
    h += `<h3>Déjà prêt depuis dimanche</h3><ul class="ready">${ready.map(x => `<li>${x.where === 'congel' ? '❄️' : '✅'} ${esc(x.comp.name)}${x.where === 'congel' ? ' : sors-le du congélateur la veille' : ''}</li>`).join('')}</ul>`;
  }
  if (compSteps.length) {
    h += `<h3>${ready.length ? 'À préparer le jour même' : 'Les préparations'}</h3>`;
    for (const c of compSteps) h += `<details class="fold prep"><summary><b>${esc(c.name)}</b> <span class="muted small">▾</span></summary><ol class="steps-list">${c.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></details>`;
  }
  h += `<h3>${r.comps.length ? 'Au moment du repas' : 'Préparation'}</h3><ol class="steps-list">${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    <p class="small muted">Temps et quantités indicatifs : fie-toi à l'aspect décrit, ajoute de l'eau si besoin.</p>`;
  const fav = state.favorites.includes(id);
  h += `<div class="actions-grid">
    ${at ? `<button class="btn btn-primary wide" data-act="changemeal" data-id="${at.date}|${at.slot}">Changer ce repas</button>` : ''}
    <button class="btn btn-secondary" data-act="fav" data-id="${id}">${fav ? '♥ Favori' : '♡ Favori'}</button>
    <button class="btn btn-secondary" data-act="hide" data-id="${id}">${state.hidden.includes(id) ? 'Proposer à nouveau' : "Je n'aime pas"}</button>
  </div>`;
  openSheet(h);
  ACTIONS.rportions = d => { sheetPortions = Math.max(1, sheetPortions + Number(d)); recipeSheet(id, at, true); };
}
ACTIONS.fav = id => { const on = A.toggleFavorite(state, id); S.save(state); render(); toast(on ? 'Ajoutée aux favoris : elle reviendra plus souvent.' : 'Retirée des favoris.'); };
ACTIONS.hide = id => { const on = A.toggleHidden(state, id); closeSheet(); commit(); toast(on ? 'Elle ne sera plus proposée.' : 'Elle est de nouveau proposée.'); };

/* ================= Batch : séance du dimanche, jour par jour, courses ================= */

const EXTRAS = [['cake-ig-bas', 8, 'Cake à IG bas (8 tranches)'], ['houmous', 4, 'Houmous (4 portions)'], ['oeufs-durs', 3, 'Œufs durs (6 œufs)'], ['crepes-ig-bas', 4, 'Crêpes à IG bas (4 portions)'], ['mousse-fruits', 4, 'Mousse de fruits (4 verrines)']];
const dayShort = d => JOURS_COURT[(weekDays(mondayOf(d)).indexOf(d) + 7) % 7];
const useLabel = u => `${dayShort(u.date)} ${u.slot === 'dejeuner' ? 'midi' : 'soir'}`;
const fmtPortions = n => `${Number.isInteger(n) ? n : n.toFixed(1).replace('.', ',')} portion${n > 1 ? 's' : ''}`;

function viewBatch() {
  const w = M.weekOf(state, week);
  let h = pager(weekLabel(week), labelWeek(week), 'week');
  if (!Object.keys(w.meals).length) {
    return h + `<div class="banner info"><span>Choisis d'abord des menus pour cette semaine.</span><button class="btn btn-primary" data-act="gomenus">Menus</button></div>`;
  }
  const tabs = [['seance', w.mode === 'batch' ? 'Séance du dimanche' : 'Préparations'], ['jours', 'Jour par jour'], ['courses', 'Courses']];
  h += `<div class="chips">${tabs.map(([id, n]) => `<button class="chip ${batchTab === id ? 'on' : ''}" data-act="btab" data-id="${id}">${n}</button>`).join('')}</div>`;
  if (batchTab === 'courses') return h + viewCourses();
  const p = M.weekPrep(state, week);
  if (batchTab === 'jours') return h + viewDays(p);
  if (!p.batch) {
    return h + `<div class="banner info"><span>Cette semaine est « au jour le jour » : tout se prépare le jour même (voir Jour par jour). Pour cuisiner le dimanche, passe en batch.</span><button class="btn btn-primary" data-act="tobatch">Passer en batch</button></div>`;
  }
  h += `<div class="section" style="margin-top:12px"><div class="card">
    <p style="margin:0 0 6px"><b>${esc(cap(labelDayLong(p.session)))}</b> · ${plural(p.count, 'préparation')} pour ${people() > 1 ? `${people()} personnes` : 'toi'}</p>
    <p class="small muted" style="margin:0">Dans l'ordre : les cuissons longues d'abord, le four ensuite, le reste pendant que ça cuit. Range chaque préparation dans une boîte étiquetée.</p>
  </div></div>
  <div class="section-title">En plus pour la semaine</div>
  <div class="chips">${EXTRAS.map(([id, n, label]) => `<button class="chip ${(w.extras || {})[id] ? 'on' : ''}" data-act="extra" data-id="${id}|${n}">${esc(label)}</button>`).join('')}</div>`;
  p.phases.forEach((ph, i) => {
    h += `<div class="section-title">${i + 1}. ${esc(ph.name)}</div>${ph.tip ? `<p class="small muted" style="margin:-4px 16px 8px">${esc(ph.tip)}</p>` : ''}<div class="section stack">`;
    for (const it of ph.items) {
      const ing = M.scaledComp(it.comp, it.portions).map(([id, q]) => { const l = M.formatLine(id, q); return `${l.qty} ${l.name}`.trim(); });
      const uses = it.uses.map(useLabel);
      if (it.extra) uses.push('en plus');
      h += `<details class="card prep-card"><summary>
          <div class="ptop"><b>${esc(it.comp.name)}</b><span class="badge">${fmtPortions(it.portions)}</span></div>
          <p class="s">${esc(uses.join(', '))}${it.congel ? ' · ❄️ une partie au congélateur' : ''}</p>
          <p class="ingline">${esc(ing.join(' · '))}</p></summary>
        <ol class="steps-list">${it.comp.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
        <p class="small muted">${it.congel ? `Garde au frigo ce qui est mangé d'ici ${it.comp.keeps} jours ; congèle le reste en portions et sors-le la veille.` : `Se garde ${it.comp.keeps} jours au frigo.`}</p>
      </details>`;
    }
    h += '</div>';
  });
  return h + '<div style="height:12px"></div>';
}

function viewDays(p) {
  let h = '';
  for (const date of weekDays(week)) {
    const items = p.days.filter(d => d.date === date);
    if (!items.length) continue;
    h += `<div class="section-title">${esc(cap(labelDay(date)))}</div><div class="section stack">`;
    for (const d of items) {
      if (d.cantine) { h += `<div class="card small">🏢 ${d.slot === 'dejeuner' ? 'Midi' : 'Soir'} : cantine</div>`; continue; }
      const todo = d.today.map(t => t.comp.name);
      h += `<div class="card day-job" data-act="meal" data-id="${date}|${d.slot}">
        <p class="t"><b>${d.slot === 'dejeuner' ? 'Midi' : 'Soir'}</b> · ${d.recipe.emoji} ${esc(d.recipe.name)}</p>
        ${d.ready.length ? `<p class="s">✅ Prêt : ${esc(d.ready.map(x => x.comp.name + (x.where === 'congel' ? ' (❄️ à sortir la veille)' : '')).join(', '))}</p>` : ''}
        ${todo.length ? `<p class="s">🔪 À faire : ${esc(todo.join(', '))}</p>` : ''}
        <p class="s muted">${esc(d.recipe.steps[0] || '')}</p>
      </div>`;
    }
    h += '</div>';
  }
  return h + '<div style="height:12px"></div>';
}

const aisleInfo = id => (id === 'placard' ? { name: "Placard : vérifie ce qu'il te reste", icon: '🗄️' } : AISLES.find(a => a.id === id) || { name: id, icon: '•' });

function viewCourses() {
  const groups = M.shoppingList(state, week);
  const shop = state.shopping[week] || { checked: [], extras: [] };
  const all = groups.flatMap(g => g.items);
  const done = all.filter(i => shop.checked.includes(i.id)).length + shop.extras.filter(x => x.done).length;
  let h = `<div class="lead-actions"><button class="btn btn-primary" data-act="shareshop">Partager la liste</button></div>
    <p class="count">${done} / ${all.length + shop.extras.length} dans le panier · pour ${people() > 1 ? `${people()} personnes` : '1 personne'}, quantités arrondies au-dessus. Ajoute en bas ce qu'il faut pour les petits-déjeuners et collations.</p>`;
  for (const g of groups) {
    const a = aisleInfo(g.aisle);
    h += `<div class="section-title">${a.icon} ${esc(a.name)}</div><div class="section"><div class="card" style="padding:0 14px">`;
    for (const it of g.items) {
      const on = shop.checked.includes(it.id);
      h += `<div class="shop-item ${on ? 'on' : ''}" data-act="shop" data-id="${it.id}"><span class="box">✓</span>
        <div class="main"><p class="t">${esc(it.name)}</p><p class="s">${esc(it.used.join(', '))}</p></div><span class="q">${esc(it.buy)}</span></div>`;
    }
    h += '</div></div>';
  }
  h += `<div class="section-title">✚ En plus</div><div class="section"><div class="card" style="padding:0 14px">
    ${shop.extras.map(x => `<div class="shop-item ${x.done ? 'on' : ''}" data-act="sextra" data-id="${x.id}"><span class="box">✓</span><div class="main"><p class="t">${esc(x.text)}</p></div><button class="x" data-act="delsextra" data-id="${x.id}" aria-label="Retirer">×</button></div>`).join('')}
    <form class="add-row" id="extraForm" style="padding:10px 0"><input name="t" placeholder="Ex. : yaourts, fruits, pain complet" autocomplete="off"><button class="btn btn-primary">Ajouter</button></form>
  </div></div><div style="height:12px"></div>`;
  return h;
}
function mountBatch(root) {
  const f = root.querySelector('#extraForm');
  if (f) f.onsubmit = e => { e.preventDefault(); A.addShopExtra(state, week, f.elements.t.value); commit(); };
}
ACTIONS.btab = t => { batchTab = t; render(); };
ACTIONS.gomenus = () => go('menus');
ACTIONS.tobatch = () => { A.setMode(state, week, 'batch'); commit(); };
ACTIONS.extra = v => {
  const [id, n] = v.split('|');
  const w = M.weekOf(state, week);
  A.setExtra(state, week, id, (w.extras || {})[id] ? 0 : Number(n));
  commit();
};
ACTIONS.shop = id => { A.toggleShopItem(state, week, id); commit(); };
ACTIONS.sextra = id => { A.toggleShopExtra(state, week, id); commit(); };
ACTIONS.delsextra = id => { A.removeShopExtra(state, week, id); commit(); };
ACTIONS.shareshop = async () => {
  const shop = state.shopping[week] || { checked: [], extras: [] };
  const lines = [`Courses ${labelWeek(week)}`];
  for (const g of M.shoppingList(state, week)) {
    const items = g.items.filter(i => !shop.checked.includes(i.id));
    if (!items.length) continue;
    lines.push('', aisleInfo(g.aisle).name.toUpperCase());
    for (const i of items) lines.push(`- ${i.name} : ${i.buy}`);
  }
  const extras = shop.extras.filter(x => !x.done);
  if (extras.length) { lines.push('', 'EN PLUS'); for (const x of extras) lines.push(`- ${x.text}`); }
  const text = lines.join('\n');
  try {
    if (navigator.share) { await navigator.share({ title: 'Liste de courses', text }); return; }
    await navigator.clipboard.writeText(text);
    toast('Liste copiée : colle-la où tu veux.');
  } catch (e) { if (e && e.name !== 'AbortError') toast('Partage impossible sur cet appareil.'); }
};

/* ================= Repères ================= */

const MARK = { ok: '✅', limit: '⚠️', no: '⛔' };

function viewReperes() {
  let h = `<p class="small muted" style="padding:14px 16px 0;margin:0">Le plan de ta nutritionniste, adapté à ton régime (pas de viande). ✅ oui · ⚠️ avec modération · ⛔ à éviter.</p>`;
  h += '<div class="section-title">Le plan</div><div class="section stack">';
  for (const sec of PLAN) {
    h += `<details class="card fold guide"><summary><b>${sec.icon} ${esc(sec.title)}</b><span class="muted">▾</span></summary>
      <ul class="guide-list">${sec.items.map(([k, t]) => `<li class="${k}"><span>${MARK[k]}</span><span>${esc(t)}</span></li>`).join('')}</ul></details>`;
  }
  h += '</div><div class="section-title">Au restaurant</div><div class="section stack">';
  for (const r of RESTAURANTS) {
    h += `<details class="card fold guide"><summary><b>${r.icon} ${esc(r.name)}</b><span class="muted">▾</span></summary>
      <ul class="guide-list"><li class="ok"><span>✅</span><span>${esc(r.choose)}</span></li><li class="no"><span>⛔</span><span>${esc(r.avoid)}</span></li></ul></details>`;
  }
  h += '</div><div class="section-title">Les farines selon leur IG</div><div class="section stack">';
  for (const f of FLOURS) {
    h += `<details class="card fold guide"><summary><b>${f.level === 'bas' ? '✅' : f.level === 'moyen' ? '⚠️' : '⛔'} ${esc(f.name)}</b><span class="muted">▾</span></summary>
      <ul class="flour-list">${f.items.map(([n, ig]) => `<li><span>${esc(n)}</span><b>IG ${ig}</b></li>`).join('')}</ul></details>`;
  }
  h += `<div class="card small">${FLOUR_NOTES.map(n => `<p style="margin:0 0 6px">ℹ️ ${esc(n)}</p>`).join('')}</div>`;
  h += '</div><div class="section-title">Idées de la nutritionniste</div><div class="section stack"><div class="card"><ul class="guide-list">';
  h += NUTRI_TIPS.map(t => `<li class="ok"><span>💡</span><span>${esc(t)}</span></li>`).join('');
  h += `</ul></div><div class="card" style="padding:0 14px">${M.RECIPES.filter(r => r.src === 'nutri').map(r => recRow(r)).join('')}</div></div><div style="height:12px"></div>`;
  return h;
}

/* ================= Réglages ================= */

const containerRow = c => `<div class="cont-row" data-cid="${esc(c.id)}"><input name="cname" value="${esc(c.name)}" aria-label="Nom du contenant"><input name="ccl" inputmode="decimal" value="${c.ml / 10}" aria-label="Centilitres"><span>cl</span><button type="button" class="x" data-rmcont aria-label="Retirer">×</button></div>`;

function viewReglages() {
  const s = state.settings;
  const range = M.defaultReportRange(state, T());
  const hidden = state.hidden.map(id => M.recipe(id)).filter(Boolean);
  let h = `<div class="section-title">Rendez-vous et compte rendu</div>
  <div class="section"><div class="card"><form id="rdvForm">
    <div class="field"><label>Prochain rendez-vous</label><input type="date" name="rdv" value="${s.rdv || ''}"></div>
    <div class="row2">
      <div class="field"><label>Du</label><input type="date" name="from" value="${range.from}"></div>
      <div class="field"><label>Au</label><input type="date" name="to" value="${range.to}"></div>
    </div>
    <p class="hint" style="margin:-6px 0 12px">Par défaut : les 7 jours avant le rendez-vous. A4 paysage, une semaine par page.</p>
    <button class="btn btn-primary" type="button" data-act="report">📄 Créer le compte rendu</button>
  </form></div></div>`;
  h += '<div class="section-title">Traitements <button class="link" data-act="treat">+ Ajouter</button></div><div class="section stack">';
  if (!state.treatments.length) h += '<p class="empty">Aucun traitement suivi. Touche « + Ajouter » (ex. : Tardyféron).</p>';
  for (const t of state.treatments) {
    const started = T() >= t.start;
    const a = M.adherence(state, t, T());
    const status = !started ? `commence le ${labelDay(t.start)}` : t.end && T() > t.end ? `terminé le ${labelDay(t.end)}` : t.end ? `jusqu'au ${labelDay(t.end)}` : 'en cours';
    h += `<div class="card" data-act="treat" data-id="${t.id}"><p style="margin:0"><b>💊 ${esc(t.name)}</b> <span class="muted small">${esc(status)}</span></p>
      ${started ? `<p class="small" style="margin:4px 0 0">Pris ${a.taken} jour${a.taken > 1 ? 's' : ''} sur ${a.days}${a.missed.length ? ` · oubliés : ${a.missed.slice(-5).map(labelDay).join(', ')}` : ' ✓'}</p>` : ''}</div>`;
  }
  h += '</div>';
  h += `<div class="section-title">Eau</div><div class="section"><div class="card"><form id="waterForm">
    <div class="field"><label>Repère par jour (litres)</label><input name="goal" inputmode="decimal" value="${String((s.waterGoal || 1500) / 1000).replace('.', ',')}"></div>
    <p class="label">Mes contenants (nom et contenance)</p>
    <div id="cont">${s.containers.map(containerRow).join('')}</div>
    <button type="button" class="btn btn-secondary" id="addCont" style="margin:4px 0 12px">+ Un contenant</button>
    <button class="btn btn-primary">Enregistrer</button><p class="error"></p>
  </form></div></div>`;
  h += `<div class="section-title">Menus</div><div class="section"><div class="card"><form id="peopleForm">
    <div class="field"><label>Portions cuisinées par repas</label><input name="people" inputmode="numeric" value="${people()}"></div>
    <button class="btn btn-primary">Enregistrer</button></form></div></div>
    <div class="section-title">Recettes masquées</div>
    <div class="section"><div class="card" style="padding:0 14px">${hidden.length ? hidden.map(r => recRow(r)).join('') : '<p class="empty">Aucune.</p>'}</div></div>
    <div class="section-title">Sauvegarde</div>
    <div class="section"><div class="card stack">
      <p class="small muted" style="margin:0">Tes données restent sur ce téléphone. Fais une sauvegarde de temps en temps. Les photos n'y sont pas (trop lourdes).</p>
      <button class="btn btn-secondary" data-act="backup">Télécharger une sauvegarde</button>
      <label class="btn btn-secondary" for="restoreFile">Restaurer une sauvegarde</label>
      <input type="file" id="restoreFile" accept="application/json,.json" class="hide">
      ${installPrompt ? "<button class=\"btn btn-primary\" data-act=\"install\">Installer l'appli</button>" : ''}
    </div></div>
    <p class="count" style="text-align:center;padding:18px 16px">Mon Assiette ${APP_VERSION}</p>`;
  return h;
}

function mountReglages(root) {
  const rf = root.querySelector('#rdvForm');
  rf.elements.rdv.onchange = () => {
    state.settings.rdv = rf.elements.rdv.value || null;
    S.save(state);
    const r = M.defaultReportRange(state, T());
    rf.elements.from.value = r.from; rf.elements.to.value = r.to;
  };
  const wf = root.querySelector('#waterForm');
  const bindRm = () => wf.querySelectorAll('[data-rmcont]').forEach(b => { b.onclick = () => b.parentElement.remove(); });
  bindRm();
  wf.querySelector('#addCont').onclick = () => {
    wf.querySelector('#cont').insertAdjacentHTML('beforeend', containerRow({ id: '', name: '', ml: 250 }));
    bindRm();
  };
  wf.onsubmit = e => {
    e.preventDefault();
    try {
      const goal = num(wf.elements.goal.value);
      if (!(goal > 0 && goal < 10)) throw new Error('Indique un repère en litres, par exemple 1,5.');
      const list = [...wf.querySelectorAll('.cont-row')].map(r => ({ id: r.dataset.cid, name: r.querySelector('[name=cname]').value, ml: num(r.querySelector('[name=ccl]').value) * 10 }));
      A.setContainers(state, list);
      state.settings.waterGoal = Math.round(goal * 1000);
      commit(); toast('Enregistré.');
    } catch (ex) { wf.querySelector('.error').textContent = ex.message; }
  };
  const pf = root.querySelector('#peopleForm');
  pf.onsubmit = e => { e.preventDefault(); const n = Math.round(num(pf.elements.people.value)); state.settings.people = n > 0 ? Math.min(n, 12) : 1; commit(); toast('Enregistré.'); };
  root.querySelector('#restoreFile').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = S.parseBackup(await file.text());
      const snap = JSON.stringify(state);
      state = next;
      commit();
      toast('Sauvegarde restaurée.', 'Annuler', () => { state = S.normalize(JSON.parse(snap)); commit(); });
    } catch (ex) { toast(ex.message); }
  };
}

ACTIONS.treat = id => {
  const t = id ? state.treatments.find(x => x.id === id) : { name: '', start: T(), end: '', moment: 'matin', note: '' };
  if (!t) return;
  const moments = ['matin', 'midi', 'soir', 'au coucher', 'à jeun'];
  let hist = '';
  if (id) {
    const days = [];
    for (let d = addDays(T(), -13); d <= T(); d = addDays(d, 1)) if (M.isActive(t, d)) days.push(d);
    hist = days.length ? `<h3>14 derniers jours</h3><div class="intake-grid">${days.map(d => `<button type="button" class="chip ${M.tookOn(state, t, d) ? 'on' : ''}" data-act="intakeday" data-id="${t.id}|${d}">${esc(labelDay(d).replace(/ \S+$/, ''))}<small>${M.tookOn(state, t, d) ? '✓' : '—'}</small></button>`).join('')}</div>
      <p class="small muted">Touche un jour pour corriger un oubli de saisie.</p>` : '';
  }
  openSheet(`<form><h2>${id ? esc(t.name) : 'Nouveau traitement'}</h2>
    <div class="field"><label>Nom</label><input name="name" value="${esc(t.name)}" placeholder="Ex. : Tardyféron" required></div>
    <div class="row2">
      <div class="field"><label>Début</label><input type="date" name="start" value="${t.start}" required></div>
      <div class="field"><label>Fin (facultatif)</label><input type="date" name="end" value="${t.end || ''}"></div>
    </div>
    <div class="field"><label>Moment de la prise</label><select name="moment">${moments.map(m => `<option ${m === t.moment ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
    <div class="field"><label>Note (facultatif)</label><input name="note" value="${esc(t.note)}" placeholder="Ex. : 1 comprimé"></div>
    <p class="hint">Pour le fer, on conseille souvent de le prendre à distance du thé, du café et des laitages : suis la notice et ton médecin.</p>
    ${hist}
    ${btnRow(id ? 'Enregistrer' : 'Ajouter')}
    ${id ? `<button type="button" class="btn btn-danger" style="margin-top:10px" data-act="deltreat" data-id="${id}">Supprimer ce traitement</button>` : ''}
  </form>`, root => bindForm(root, f => {
    A.saveTreatment(state, { id: id || null, name: f.elements.name.value, start: f.elements.start.value, end: f.elements.end.value, moment: f.elements.moment.value, note: f.elements.note.value });
    closeSheet(); commit();
  }));
};
ACTIONS.intakeday = v => {
  const [id, d] = v.split('|');
  A.toggleIntake(state, id, d, '—');
  S.save(state);
  render();
  ACTIONS.treat(id);
};
ACTIONS.deltreat = id => { closeSheet(); withUndo('Traitement supprimé.', () => A.removeTreatment(state, id)); };

ACTIONS.backup = () => {
  const blob = new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `mon-assiette-${T()}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
};
ACTIONS.install = async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  render();
};

/* ================= Compte rendu (impression / PDF) ================= */

let printOpen = false;
ACTIONS.report = () => {
  const f = $('#rdvForm');
  const from = f.elements.from.value, to = f.elements.to.value;
  if (!from || !to || to < from) { toast('Choisis des dates valides.'); return; }
  if ((new Date(to) - new Date(from)) / 86400000 > 62) { toast('Deux mois au plus à la fois.'); return; }
  const el = $('#print');
  el.innerHTML = `<div class="print-bar"><button class="btn btn-secondary" data-pact="close">Fermer</button><button class="btn btn-primary" data-pact="print">Imprimer ou PDF</button></div>
    <p class="print-tip">Dans la fenêtre d'impression : choisis « Enregistrer au format PDF » ou ton imprimante, format A4, orientation Paysage.</p>
    ${reportHtml(state, from, to)}`;
  el.classList.remove('hide');
  document.body.classList.add('printing');
  printOpen = true;
  history.pushState({ print: true }, '');
  showPhotos(el);
  window.scrollTo(0, 0);
  el.querySelector('[data-pact=print]').onclick = () => window.print();
  el.querySelector('[data-pact=close]').onclick = () => history.back();
};
function closePrint() {
  printOpen = false;
  $('#print').classList.add('hide');
  $('#print').innerHTML = '';
  document.body.classList.remove('printing');
}

/* ================= Démarrage ================= */

render();
S.requestPersistence();
if (loaded.reset) toast("Nouvelle version : l'appli repart de zéro, comme prévu.");

window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; if (view === 'reglages') render(); });

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').then(reg => {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update(); });
  }).catch(() => {});
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading || !navigator.serviceWorker.controller || sheetOpen || printOpen) return;
    reloading = true;
    location.reload();
  });
}

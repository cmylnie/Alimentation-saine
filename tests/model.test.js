import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/model.js';
import * as A from '../js/actions.js';
import { emptyState } from '../js/store.js';
import { weekDays, addDays } from '../js/dates.js';

const MONDAY = '2026-12-07';
let n = 0;
const ids = () => 'x' + (++n);
function seeded(seed = 1) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

test('repas deviné d\'après l\'heure', () => {
  assert.equal(M.slotFromTime('07:45'), 'petitdej');
  assert.equal(M.slotFromTime('12:40'), 'dejeuner');
  assert.equal(M.slotFromTime('16:30'), 'collation');
  assert.equal(M.slotFromTime('20:05'), 'diner');
});

test('suggestion : une protéine animale par jour, fromage seulement le midi, pas de doublon', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const s = emptyState();
    A.suggest(s, MONDAY, {}, seeded(seed));
    const recs = [];
    for (const d of weekDays(MONDAY)) {
      const l = M.recipe(M.mealAt(s, d, 'dejeuner').recipeId), di = M.recipe(M.mealAt(s, d, 'diner').recipeId);
      assert.equal([l, di].filter(M.isAnimal).length, 1, `${d} (graine ${seed})`);
      assert.ok(!M.lunchOnly(di), `${d} : fromage le soir`);
      recs.push(l.id, di.id);
    }
    assert.equal(new Set(recs).size, recs.length, 'recette en double');
    assert.ok(recs.filter(id => M.recipe(id).protein === 'tofu').length <= 1, 'tofu plus d\'une fois');
  }
});

test('suggestion : jours de cantine, repas déjà choisis gardés, recettes masquées exclues', () => {
  const s = emptyState();
  A.setMeal(s, MONDAY, MONDAY, 'diner', { recipeId: 'dahl-riz' });
  s.hidden.push('saumon-riz-brocoli');
  A.suggest(s, MONDAY, { cantine: [0, 2] }, seeded(7));
  assert.deepEqual(M.mealAt(s, MONDAY, 'dejeuner'), { cantine: true });
  assert.equal(M.mealAt(s, MONDAY, 'diner').recipeId, 'dahl-riz');
  assert.ok(!M.isAnimal(M.recipe(M.mealAt(s, addDays(MONDAY, 2), 'diner').recipeId)), 'cantine le midi : soir végétal');
  const all = Object.values(M.weekOf(s, MONDAY).meals).map(m => m.recipeId).filter(Boolean);
  assert.ok(!all.includes('saumon-riz-brocoli'));
});

test('tofu : pas de nouveau tofu si déjà mangé dans les 14 jours', () => {
  const s = emptyState();
  A.addEntry(s, { date: addDays(MONDAY, -5), time: '12:30', slot: 'dejeuner', text: 'tofu sauté et riz' }, ids);
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const c = JSON.parse(JSON.stringify(s));
    A.suggest(c, MONDAY, {}, seeded(seed));
    const recs = Object.values(M.weekOf(c, MONDAY).meals).map(m => M.recipe(m.recipeId));
    assert.ok(!recs.some(r => r.protein === 'tofu'), `graine ${seed}`);
  }
});

test('batch : préparations du dimanche regroupées, conservation et congélation', () => {
  const s = emptyState();
  A.setMode(s, MONDAY, 'batch');
  A.setMeal(s, MONDAY, MONDAY, 'dejeuner', { recipeId: 'cabillaud-quinoa' });            // quinoa + légumes rôtis
  A.setMeal(s, MONDAY, addDays(MONDAY, 1), 'diner', { recipeId: 'bowl-quinoa-dahl' });   // quinoa ½ + dahl + chou-fleur
  A.setMeal(s, MONDAY, addDays(MONDAY, 5), 'dejeuner', { recipeId: 'dahl-riz' });        // samedi : dahl congelé
  A.setMeal(s, MONDAY, addDays(MONDAY, 2), 'dejeuner', { recipeId: 'pates-haricots-blancs' }); // pâtes : le jour même
  A.setMeal(s, MONDAY, addDays(MONDAY, 3), 'dejeuner', { cantine: true });
  A.setExtra(s, MONDAY, 'cake-ig-bas', 8);
  const p = M.weekPrep(s, MONDAY);
  assert.equal(p.session, addDays(MONDAY, -1));
  const items = Object.fromEntries(p.phases.flatMap(ph => ph.items).map(it => [it.comp.id, it]));
  assert.equal(items.quinoa.portions, 1.5);
  assert.equal(items.dahl.portions, 2);
  assert.ok(items.dahl.congel, 'le dahl du samedi part au congélateur');
  assert.ok(!items.pates, 'les pâtes se cuisent le jour même');
  assert.equal(items['cake-ig-bas'].portions, 8);
  const mercredi = p.days.find(d => d.date === addDays(MONDAY, 2));
  assert.deepEqual(mercredi.today.map(t => t.comp.id), ['pates']);
  assert.ok(p.days.find(d => d.date === addDays(MONDAY, 3)).cantine);
  // phases dans l'ordre : cuissons longues avant le four
  assert.deepEqual(p.phases.map(ph => ph.id).slice(0, 2), ['long', 'four']);
});

test('au jour le jour : tout se prépare le jour même', () => {
  const s = emptyState();
  A.setMeal(s, MONDAY, MONDAY, 'dejeuner', { recipeId: 'cabillaud-quinoa' });
  const p = M.weekPrep(s, MONDAY);
  assert.equal(p.count, 0);
  assert.deepEqual(p.days[0].today.map(t => t.comp.id), ['quinoa', 'legumes-rotis']);
});

test('courses : un ingrédient = une ligne, portions × personnes, placard à part', () => {
  const s = emptyState();
  s.settings.people = 2;
  A.setMeal(s, MONDAY, MONDAY, 'dejeuner', { recipeId: 'cabillaud-quinoa' });
  A.setMeal(s, MONDAY, addDays(MONDAY, 1), 'diner', { recipeId: 'salade-thon-quinoa' });
  const items = M.shoppingList(s, MONDAY).flatMap(g => g.items);
  const q = items.filter(i => i.id === 'quinoa');
  assert.equal(q.length, 1);
  assert.equal(q[0].qty, 220);
  assert.equal(items.find(i => i.id === 'thon').buy, '3 × boîte de 140 g');
  assert.equal(M.shoppingList(s, MONDAY).find(g => g.items.some(i => i.id === 'huile-olive')).aisle, 'placard');
});

test('journal : photo ou texte suffit, rien d\'autre n\'est obligatoire', () => {
  const s = emptyState();
  assert.throws(() => A.addEntry(s, { date: MONDAY, time: '12:30', text: '  ' }, ids));
  const a = A.addEntry(s, { date: MONDAY, time: '12:30', photos: ['ph1'] }, ids);
  assert.equal(a.slot, 'dejeuner');
  const b = A.addEntry(s, { date: MONDAY, time: '08:00', text: 'tartines, yaourt' }, ids);
  assert.deepEqual(M.dayEntries(s, MONDAY).map(e => e.id), [b.id, a.id]);
  assert.throws(() => A.updateEntry(s, a.id, { photos: [] }), 'ni photo ni texte');
  assert.deepEqual(A.removeEntry(s, a.id), ['ph1']);
});

test('journal : rappels doux d\'après le texte', () => {
  const w = (slot, text) => M.entryWarnings({ slot, text });
  assert.ok(w('diner', 'Saumon, riz, pain').some(m => /pain/i.test(m)));
  assert.equal(w('petitdej', 'Pain complet, beurre, yaourt').length, 0);
  assert.ok(w('diner', 'quinoa, feta, salade').some(m => /soir/.test(m)));
  assert.equal(w('dejeuner', 'quinoa, feta, salade').length, 0);
  assert.equal(w('diner', 'fromage blanc et pomme').length, 0, 'le fromage blanc est un laitage');
  assert.ok(w('dejeuner', 'purée de pommes de terre').length);
  assert.equal(w('dejeuner', 'purée de patate douce, brocoli').length, 0);
  assert.ok(w('collation', 'un jus d\'orange').length);
  assert.ok(w('dejeuner', 'poisson pané').some(m => /pané/.test(m)));
  const s = emptyState();
  A.addEntry(s, { date: MONDAY, time: '12:30', slot: 'dejeuner', text: 'omelette, lentilles, haricots verts' }, ids);
  A.addEntry(s, { date: MONDAY, time: '20:00', slot: 'diner', text: 'saumon et riz' }, ids);
  const d = M.dayWarnings(s, MONDAY);
  assert.ok(d.some(m => /une seule fois/.test(m)));
  assert.ok(d.some(m => /Dîner : pense aux légumes/.test(m)));
});

test('eau : total du jour en ml', () => {
  const s = emptyState();
  A.addWater(s, MONDAY, { ml: 750, name: 'Gourde' }, '09:00', ids);
  const v = A.addWater(s, MONDAY, { ml: 120, name: 'Verre cantine' }, '12:30', ids);
  assert.equal(M.waterTotal(s, MONDAY), 870);
  A.removeWater(s, MONDAY, v.id);
  assert.equal(M.waterTotal(s, MONDAY), 750);
  assert.throws(() => A.addWater(s, MONDAY, { ml: 0 }, '10:00', ids));
  assert.throws(() => A.setContainers(s, [{ name: '', ml: 100 }]));
});

test('traitement : jours pris sur la période, bornés au début et à la fin', () => {
  const s = emptyState();
  const t = A.saveTreatment(s, { name: 'Tardyféron', start: MONDAY, end: addDays(MONDAY, 29), moment: 'matin' });
  assert.throws(() => A.saveTreatment(s, { name: 'X', start: MONDAY, end: addDays(MONDAY, -1) }));
  A.toggleIntake(s, t.id, MONDAY, '08:00');
  A.toggleIntake(s, t.id, addDays(MONDAY, 2), '08:10');
  const a = M.adherence(s, t, addDays(MONDAY, 3));
  assert.equal(a.taken, 2);
  assert.equal(a.days, 4);
  assert.deepEqual(a.missed, [addDays(MONDAY, 1), addDays(MONDAY, 3)]);
  assert.ok(!M.isActive(t, addDays(MONDAY, 30)));
  assert.equal(A.toggleIntake(s, t.id, MONDAY, '09:00'), false, 'deuxième appui : annule');
});

test('compte rendu : 7 jours avant le rendez-vous, une page par semaine', () => {
  const s = emptyState();
  s.settings.rdv = '2026-12-15';
  const r = M.defaultReportRange(s, '2026-12-01');
  assert.deepEqual(r, { from: '2026-12-08', to: '2026-12-14' });
  A.addEntry(s, { date: '2026-12-08', time: '12:30', text: 'quinoa, poisson, brocoli', mood: 3, feel: ['rassasiee'] }, ids);
  A.addWater(s, '2026-12-08', { ml: 750 }, '10:00', ids);
  const pages = M.reportPages(s, r.from, r.to);
  assert.equal(pages.length, 1);
  assert.equal(pages[0].length, 7);
  assert.equal(pages[0][0].slots.dejeuner.length, 1);
  assert.equal(pages[0][0].water, 750);
  assert.equal(M.reportPages(s, '2026-12-01', '2026-12-14').length, 2);
  assert.deepEqual(M.defaultReportRange(emptyState(), '2026-12-01'), { from: '2026-11-25', to: '2026-12-01' });
});

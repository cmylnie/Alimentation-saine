import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INGREDIENTS, AISLES, UNITS } from '../js/data/ingredients.js';
import { COMPONENTS, PHASES } from '../js/data/components.js';
import { RECIPES, PROTEINS } from '../js/data/recipes.js';
import { CHECKS } from '../js/data/guide.js';
import * as M from '../js/model.js';

const norm = M.norm;

test('ingrédients : identifiants et noms uniques, rayon et unité connus', () => {
  assert.equal(new Set(INGREDIENTS.map(i => i.id)).size, INGREDIENTS.length);
  assert.equal(new Set(INGREDIENTS.map(i => norm(i.name))).size, INGREDIENTS.length);
  const aisles = new Set(AISLES.map(a => a.id));
  for (const i of INGREDIENTS) { assert.ok(aisles.has(i.aisle), i.id); assert.ok(UNITS[i.unit], i.id); }
});

test('préparations et recettes : uniquement des ingrédients et préparations connus', () => {
  const phases = new Set(PHASES.map(p => p.id));
  for (const c of COMPONENTS) {
    assert.ok(phases.has(c.phase), c.id);
    assert.ok(c.steps.length, c.id);
    for (const [id, q] of c.ing) { assert.ok(M.ingredient(id), `${c.id} : ${id}`); assert.ok(q > 0, `${c.id} : ${id}`); }
  }
  assert.equal(new Set(RECIPES.map(r => r.id)).size, RECIPES.length);
  for (const r of RECIPES) {
    for (const [id, f] of r.comps) { assert.ok(M.component(id), `${r.id} : préparation ${id}`); assert.ok(f > 0, r.id); }
    for (const [id, q] of r.fresh) { assert.ok(M.ingredient(id), `${r.id} : ${id}`); assert.ok(q > 0, `${r.id} : ${id}`); }
    assert.ok(r.steps.length, r.id);
  }
});

// Tout ce que le plan exclut, et ce que l'utilisatrice ne mange pas.
const FORBIDDEN = /poulet|boeuf|\bporc|jambon|lardon|dinde|\bveaux?\b|agneau|canard|viande|saucisse|chorizo|bacon|sardine|hareng|maquereau|haddock|rouget|fume|surimi|pane\b|panee|friture|frit\b|pomme de terre|pommes de terre|sushi|sauce soja|mayonnaise|ketchup|tempeh|steak|huile de coco|margarine|creme fraiche|camembert|brie|comte|emmental|parmesan|gouda|roquefort|\bedam\b|muesli tout|granola|bouillon cube|chataigne|maizena|farine de ble|pain de mie|brioche|croissant|jus de/;

test('aucun aliment exclu par le plan ni par le régime', () => {
  for (const i of INGREDIENTS) assert.ok(!FORBIDDEN.test(norm(i.name)), i.name);
  for (const c of COMPONENTS) for (const s of [c.name, ...c.steps]) assert.ok(!FORBIDDEN.test(norm(s)) || /cake/.test(c.id) && /pas|plutot/.test(norm(s)), `${c.id} : ${s}`);
  for (const r of RECIPES) for (const s of [r.name, ...r.steps]) assert.ok(!FORBIDDEN.test(norm(s)), `${r.id} : ${s}`);
});

test('assiettes : féculent + légumes, et une source de protéines', () => {
  const assiettes = RECIPES.filter(r => r.type === 'assiette');
  assert.ok(assiettes.length >= 30);
  for (const r of assiettes) {
    const roles = r.comps.map(([id]) => M.component(id).role);
    assert.ok(PROTEINS[r.protein], r.id);
    // le plan compte les légumineuses parmi les féculents
    assert.ok(roles.includes('feculent') || roles.includes('legumineuse'), `${r.id} : pas de féculent`);
    assert.ok(roles.includes('legume') || r.fresh.some(([id]) => ['legumes'].includes(M.ingredient(id).aisle) && !['citron', 'avocat', 'persil', 'coriandre', 'basilic', 'menthe', 'ciboulette', 'ail', 'gingembre', 'echalote', 'oignon-rouge'].includes(id)), `${r.id} : pas de légumes`);
    if (r.protein === 'vegetal') assert.ok(roles.includes('legumineuse') || roles.includes('feculent') && r.comps.some(([id]) => M.component(id).role === 'legumineuse'), `${r.id} : pas de légumineuse`);
    if (r.protein === 'vegetal' || r.protein === 'tofu') assert.ok(!M.isAnimal(r), r.id);
  }
  // de la variété dans chaque famille
  const by = p => assiettes.filter(r => r.protein === p).length;
  assert.ok(by('poisson') >= 8 && by('oeufs') >= 5 && by('vegetal') >= 12 && by('tofu') >= 1);
});

test('fromage intermédiaire : recettes réservées au midi, portion de 40 g au plus', () => {
  const avecFromage = RECIPES.filter(r => r.type === 'assiette' && M.lunchOnly(r));
  assert.ok(avecFromage.length >= 2);
  for (const r of RECIPES) for (const [id, q] of M.recipeIngredients(r)) if (M.ingredient(id).cheese) assert.ok(q <= 40, `${r.id} : ${q} g`);
});

test('poisson jusqu\'à 200 g, 2 à 3 œufs au plus', () => {
  for (const r of RECIPES.filter(x => x.type === 'assiette')) {
    const ing = Object.fromEntries(M.recipeIngredients(r));
    for (const [id, q] of Object.entries(ing)) if (M.ingredient(id).aisle === 'poisson' || ['thon', 'bonite'].includes(id)) assert.ok(q <= 200, `${r.id} : ${q} g`);
    if (ing.oeuf) assert.ok(ing.oeuf <= 3, r.id);
  }
});

test('petits-déjeuners, collations, desserts présents', () => {
  for (const [t, n] of [['petitdej', 8], ['collation', 6], ['dessert', 2]]) assert.ok(RECIPES.filter(r => r.type === t).length >= n, t);
});

test('rappels du journal : expressions valides', () => {
  for (const c of CHECKS) assert.doesNotThrow(() => new RegExp(c.re), c.id);
});

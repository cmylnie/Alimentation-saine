import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyState, normalize, parseBackup } from '../js/store.js';

test('un état incomplet est complété', () => {
  const s = normalize({ app: 'mon-assiette', version: 2, settings: { rdv: '2026-12-15' }, journal: [{ id: 'a' }] });
  assert.equal(s.settings.rdv, '2026-12-15');
  assert.equal(s.settings.waterGoal, 1500);
  assert.equal(s.settings.containers.length, 4);
  assert.deepEqual(s.weeks, {});
  assert.equal(s.journal.length, 1);
});

test('restauration : refuse un fichier étranger, ancien ou plus récent', () => {
  assert.throws(() => parseBackup('pas du json'), /lisible/);
  assert.throws(() => parseBackup(JSON.stringify({ app: 'mes-enveloppes', version: 2 })), /Mon Assiette/);
  assert.throws(() => parseBackup(JSON.stringify({ app: 'mon-assiette', version: 1 })), /ancienne/);
  assert.throws(() => parseBackup(JSON.stringify({ app: 'mon-assiette', version: 9 })), /récente/);
  assert.deepEqual(parseBackup(JSON.stringify({ ...emptyState(), favorites: ['dahl-riz'] })).favorites, ['dahl-riz']);
});

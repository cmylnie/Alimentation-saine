# Mon Assiette 2 : spécification technique

Refonte complète (décembre 2026) autour du plan d'une nutritionniste. Les données de la version 1 ne sont
pas reprises (clé `mon-assiette:v1` supprimée et photos effacées au premier lancement).

## 1. Architecture

| Fichier | Rôle |
|---|---|
| `js/data/ingredients.js` | Ingrédients autorisés : nom, rayon, unité, conditionnement, placard, `cheese` (fromage intermédiaire) |
| `js/data/components.js` | Préparations de base (quinoa, dahl, légumes rôtis…) : phase de la séance, rôle, conservation, congélation, étapes |
| `js/data/recipes.js` | Assiettes (préparations + ingrédients du jour J), petits-déjeuners, collations, desserts |
| `js/data/guide.js` | Plan résumé, restaurants, farines par IG, règles des rappels du journal |
| `js/model.js` | Calculs purs : suggestions, séance du dimanche, courses, journal, eau, traitements, compte rendu |
| `js/actions.js` | Modifications de l'état |
| `js/store.js` | `localStorage` (`mon-assiette:v2`), normalisation, sauvegardes |
| `js/photos.js` | Photos réduites (1280 px, JPEG) dans IndexedDB |
| `js/report.js` | HTML du compte rendu (A4 paysage, une semaine par page) |
| `js/app.js` | Interface : Journal, Menus, Batch, Repères, Réglages |

## 2. État enregistré

| Clé | Contenu |
|---|---|
| `settings` | `rdv`, `waterGoal` (ml), `containers` [{id, name, ml}], `people` |
| `journal` | [{id, date, time, slot, text, photos, mood (1–3), feel [rassasiee, faim, pasfini, digestion], note}] |
| `water[date]` | [{id, ml, name, time}] |
| `treatments` / `intakes[id][date]` | traitements (nom, début, fin, moment) / heure de prise |
| `weeks[lundi]` | {mode: jour \| batch, meals: {'date\|dejeuner': {recipeId} \| {cantine: true}}, extras: {idPréparation: portions}} |
| `shopping[lundi]`, `favorites`, `hidden` | courses cochées et ajouts, recettes préférées ou masquées |

## 3. Règles

- **Journal** : une photo ou un texte suffit. Heure : celle de la photo si elle a moins de 3 jours, sinon
  maintenant. Repas deviné : avant 10 h 30 petit-déjeuner, avant 15 h déjeuner, avant 18 h 30 collation, puis dîner.
- **Rappels** (doux, jamais bloquants) : mots repérés dans le texte (`CHECKS`), plus à la journée : protéine
  animale midi ET soir, tofu déjà mangé dans les 14 jours, déjeuner ou dîner noté sans légume.
- **Suggestions** : une assiette animale (poisson, œufs) par jour, alternée midi/soir ; l'autre végétale
  (céréale + légumineuse, ou tofu au plus une fois en 14 jours, journal compris) ; cantine le midi → soir
  végétal ; recettes avec fromage seulement le midi ; pas de doublon ; favoris × 2 ; en batch, préférence
  aux recettes qui partagent des préparations.
- **Séance du dimanche** (veille du lundi) : chaque préparation non `fresh` est cuisinée le dimanche ;
  mangée au-delà de `keeps` jours → congélateur (si `freeze`), sinon le jour même. Regroupées par phase :
  cuissons longues, four, feu, sans cuisson, desserts. Au jour le jour : tout se fait le jour même.
- **Courses** : ingrédients de toutes les assiettes prévues × portions, plus les extras de la séance ;
  arrondis au-dessus (pièces, 10/50/100 g, boîtes) ; produits de placard à part.
- **Compte rendu** : par défaut les 7 jours avant le rendez-vous (sinon les 7 derniers jours), au plus
  2 mois ; colonnes = jours, lignes = repas (heure, photo, texte, ressenti), eau, traitements.

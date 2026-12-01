# Repères pour travailler sur ce dépôt

- Appli en français (PWA statique, sans dépendance ni build), utilisée sur un téléphone Android (Chrome, Xiaomi).
- Lire `docs/SPEC.md` avant de modifier les règles ou les données.
- Elle suit le plan d'une nutritionniste (`js/data/guide.js`) : tout ajout de recette doit le respecter
  (test `aucun aliment exclu`). Régime : **pas de viande**, poisson oui. Poissons non aimés : sardine,
  hareng, haddock, rouget, maquereau. Pas de tempeh ; tofu nature au plus une fois toutes les 2 à 3 semaines.
- **Pas de calories** dans l'appli (choix de l'utilisatrice) : on suit le respect du plan.
- Recettes = préparations de base (`components.js`, cuisinables le dimanche) + ingrédients du jour J.
  Les temps sont indicatifs et chaque étape dit à quoi le résultat doit ressembler.
- Un aliment = un seul identifiant dans `js/data/ingredients.js`.
- Calculs purs dans `js/model.js`, modifications d'état dans `js/actions.js`, interface dans `js/app.js`,
  compte rendu dans `js/report.js`. Dates en chaînes locales via `js/dates.js` (jamais `toISOString`).
- Aucune donnée personnelle dans le code (dépôt public) : rendez-vous, traitements, journal restent sur le téléphone.
- Avant de publier : `npm test`, vérifier l'interface dans Chromium (Playwright, viewport 390×844) et le
  compte rendu en PDF A4 paysage, incrémenter `APP_VERSION` (`js/app.js`) et `CACHE` (`sw.js`),
  compléter `docs/CHANGELOG.md`.
- Textes de l'interface : tutoiement, phrases courtes, vocabulaire non technique.

# Mon Assiette

Appli pour téléphone qui accompagne un plan nutritionnel (hypocalorique, pauvre en graisses saturées et en
glucides à IG élevé), adapté à un régime sans viande (poisson oui).

- **Journal** : une photo ou quelques mots par repas (l'heure et le repas sont devinés), le ressenti après
  le repas, l'eau bue par contenant, la prise d'un traitement (ex. : Tardyféron). Rien n'est obligatoire.
- **Menus** : propositions conformes au plan (une protéine animale par jour, l'autre repas céréale +
  légumineuse, fromage seulement le midi, tofu de temps en temps), au jour le jour ou en batch du dimanche.
- **Batch** : déroulé de la séance du dimanche (dans l'ordre, avec conservation et congélation), ce qu'il
  reste à faire chaque jour, liste de courses.
- **Repères** : le plan résumé, le guide des restaurants, les farines selon leur IG.
- **Compte rendu** pour la nutritionniste : A4 paysage, une semaine par page, à imprimer ou enregistrer en PDF.

Hors connexion, données uniquement sur le téléphone. Adresse : https://cmylnie.github.io/Alimentation-saine/

## Au quotidien

| Je veux… | Où |
|---|---|
| Garder une trace d'un repas | **Journal** → 📷 Photo (ou ✎ Noter) |
| Dire comment je me sens après | Toucher le repas → 😊 😐 😣, *Rassasiée*, *Encore faim*… |
| Compter l'eau | **Journal** → boutons de mes contenants (réglables dans ⚙) |
| Cocher mon traitement | **Journal** → *Pris ✓* (traitements dans ⚙ Réglages) |
| Préparer les menus de la semaine | **Menus** → *Me proposer des menus* (jours de cantine au choix) |
| Cuisiner le dimanche | **Menus** → *Batch du dimanche*, puis **Batch** |
| Faire les courses | **Batch** → *Courses* |
| Préparer le rendez-vous | ⚙ Réglages → date du rendez-vous → *Créer le compte rendu* → Imprimer ou PDF |

Les temps de cuisson et les quantités sont indicatifs : chaque étape décrit l'aspect attendu.

## Développement

Site statique sans dépendance ni compilation. `npm test` lance les tests, `npm run serve` sert l'appli.
Voir `docs/SPEC.md`.

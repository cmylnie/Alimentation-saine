// Repères du plan nutritionnel (hypocalorique, pauvre en graisses saturées et en glucides à IG élevé —
// périménopause, insulino-résistance), adaptés au régime : pas de viande, poisson oui.
// Contenu affiché dans l'onglet « Repères » et règles des rappels du journal. Aucune donnée personnelle.

export const PLAN = [
  {
    title: 'Chaque jour', icon: '📌', items: [
      ['ok', "Eau : au moins 1,5 L, en plus du thé, de la tisane et du café."],
      ['ok', 'Protéine animale une seule fois par jour, au déjeuner ou au dîner : poisson frais ou en conserve bien égoutté (jusqu\'à 200 g environ) ou 2 à 3 œufs.'],
      ['ok', "L'autre repas : céréale complète + légumineuse (protéines végétales), avec des légumes."],
      ['ok', 'Midi et soir : féculent + légumes en grande quantité (au moins autant que le féculent).'],
      ['ok', 'Huiles végétales de 1re pression à froid (olive, colza, tournesol, sésame…) : 6 à 7 c. à s. par jour environ.'],
      ['no', 'Pas de jus de fruits ou de légumes, pas de sodas (même light), d\'ice tea, d\'eau aromatisée ni de sirops.'],
      ['limit', 'Alcool : zéro ou le minimum possible, en évitant les alcools forts et la bière.'],
    ],
  },
  {
    title: 'Petit-déjeuner', icon: '☀️', items: [
      ['ok', 'Formule 1 : pain complet, de seigle, aux céréales ou au levain grillé (3 à 4 tranches fines ou 1/3 de baguette tradition aux céréales) + beurre 15 g, ou purée d\'oléagineux 3 c. à c., ou fromage frais, ou la portion de fromage intermédiaire, ou ½ avocat + 1 œuf. ± 1 laitage frais, 1 fruit entier, ± une pointe de sirop d\'agave, de sucre de canne complet ou de confiture allégée.'],
      ['ok', "Formule 2 : 3 c. à s. de céréales complètes sans sucres ajoutés (flocons d'avoine, de blé, de riz, d'épeautre, de sarrasin, pétales de maïs) + 1 laitage nature + 2 poignées d'oléagineux + 1 fruit (ou 1 fruit séché, ou 1 carré de chocolat noir 70 %)."],
      ['no', 'Pas de pain de mie, pain au lait, pain brioché ni viennoiseries. Pas de granola ni de muesli tout prêts.'],
    ],
  },
  {
    title: 'Déjeuner', icon: '🍽️', items: [
      ['no', 'Pas de pain ni équivalent.'],
      ['ok', '150 à 180 g de féculents cuits (céréales complètes, légumineuses) + légumes à volonté. Ex. : semoule + pois chiches + légumes, chili sin carne et riz, lasagnes aux légumes et légumineuses.'],
      ['ok', '1 fruit entier (plutôt que de la compote) + fromage frais ou laitage.'],
      ['ok', '+ 1 portion de fromage intermédiaire si elle n\'a pas été prise le matin.'],
    ],
  },
  {
    title: 'Collation', icon: '🍎', items: [
      ['ok', '1 banane ou un autre fruit, OU des bâtonnets de carotte ou concombre, OU 1 tranche de pain complet ou de seigle.'],
      ['ok', '+ 2 poignées d\'oléagineux (non salés, non grillés, sans matière grasse ajoutée), OU du houmous, OU 2 carrés de chocolat noir 70 %.'],
      ['ok', 'Ou 1 à 2 tranches de cake à IG bas, avec beaucoup d\'eau.'],
    ],
  },
  {
    title: 'Dîner', icon: '🌙', items: [
      ['no', 'Pas de pain ni équivalent, pas de fromage.'],
      ['ok', 'Protéine animale (si pas prise le midi) + légumes cuits à volonté ± 150 g de féculents (3 à 6 c. à s.).'],
      ['ok', '1 fruit entier + 1 laitage frais ± quelques oléagineux.'],
    ],
  },
  {
    title: 'Laitages et fromages', icon: '🥛', items: [
      ['ok', 'Laitages frais NATURE, pas à 0 %, à tous les repas si envie : yaourt, yaourt à la grecque (le vrai, sans crème), fromage blanc, brousse, faisselle, labné, cottage cheese, cancoillotte, petits-suisses, ricotta, St Moret, carré frais, chèvre ou brebis frais (Chavroux, Petit Billy). De vache, chèvre, brebis ou végétal, en variant.'],
      ['ok', "Pour sucrer : une pointe de sirop d'agave, de miel ou de sucre de canne complet, ou des fruits."],
      ['limit', 'Fromage « intermédiaire » : 1 (à 2) portion(s) d\'environ 40 g (mozzarella, feta, chèvre ou brebis secs : crottin, bûche), le MATIN ou le MIDI, jamais le soir.'],
      ['no', 'Pour l\'instant, pas de fromage gras : camembert, brie, roquefort, comté, emmental, parmesan, gouda, edam… Éviter les triple crème (Kiri, Philadelphia).'],
    ],
  },
  {
    title: 'Féculents', icon: '🌾', items: [
      ['ok', 'Complets de préférence (pas obligatoire) : pâtes, riz, patate douce, semoule, blé, boulghour, quinoa, millet, sarrasin, orge, galettes de sarrasin, mélanges céréales-légumineuses.'],
      ['ok', 'Légumineuses selon ta tolérance digestive : lentilles, lentilles corail, haricots secs, pois chiches, haricots rouges, fèves, edamame, pois cassés.'],
      ['ok', 'Pâte à pizza maison avec des farines à IG bas (+ eau, levure, sel, ± œuf).'],
      ['no', 'Pas de pommes de terre (surtout en purée ou en frites) ni de riz à sushi : leur IG est le plus élevé.'],
      ['no', 'Pas de pain au déjeuner ni au dîner : le remplacer par un féculent. Éviter les pâtes brisée, feuilletée ou sablée.'],
    ],
  },
  {
    title: 'Associations céréales + légumineuses', icon: '🫘', items: [
      ['ok', 'Couscous : semoule de blé + pois chiches.'],
      ['ok', 'Quinoa + œuf ou flageolets. Quinoa ou millet + haricots rouges et oléagineux. Quinoa + lentilles corail.'],
      ['ok', 'Galette de quinoa-millet + légumes. Falafels + légumes.'],
      ['ok', 'Riz de Camargue + haricots verts ; riz + oléagineux ; riz + lentilles et légumes ; riz + haricots rouges.'],
      ['ok', 'Maïs cuit, potiron, sarrasin (graines). Haricots rouges + sauce tomate + céréale complète.'],
      ['ok', 'Toujours avec des légumes cuits et/ou crus. À réintroduire selon ta tolérance digestive.'],
      ['no', 'Pas de protéines végétales reconstituées (steak ou saucisses de soja). Pas de tempeh. Tofu nature : de temps en temps seulement (une fois toutes les 2 à 3 semaines).'],
    ],
  },
  {
    title: 'Légumes et fruits', icon: '🥦', items: [
      ['ok', 'Légumes à chaque repas, crus (selon ta tolérance) et cuits ++ : artichaut, asperges, brocoli, betterave, aubergine, concombre, choux (rave, rouge, blanc, fleur), céleri, cardon, courgette, fenouil, gombo, haricots verts, petits pois, champignons, potiron, carotte, panais, potimarron, butternut, épinards, blettes, kale, endives, germes de soja, poivrons, tomates (sans peau ni pépins).'],
      ['ok', 'Mélanger plusieurs légumes à chaque repas.'],
      ['limit', 'Pas trop de salade verte type iceberg : préférer la mâche, les pousses d\'épinard, + ½ avocat.'],
      ['ok', 'Tous les fruits, crus ou cuits, entiers, pendant les repas.'],
      ['limit', 'Sans abuser des bananes, mangues, figues, raisins, litchis.'],
      ['limit', 'Fruits séchés (raisins secs, dattes, figues, abricots secs) : à éviter, ou en très petite quantité. Ne pas les confondre avec les oléagineux (amandes, noix, noisettes, cajou… nature), qui sont conseillés.'],
    ],
  },
  {
    title: 'Matières grasses et cuisine', icon: '🫒', items: [
      ['ok', "L'essentiel des graisses : huiles végétales de 1re pression à froid (olive, tournesol, Isio 4, colza, arachide, sésame…)."],
      ['limit', '± 1 c. à s. de crème végétale ou de lait de coco.'],
      ['ok', 'Cuisiner avec : ail, oignon, aromates, poivre, sel (peu), épices, moutarde, sauce tomate maison, basilic, coriandre, menthe fraîche.'],
      ['no', 'Pas de cuisine au beurre ni à la crème fraîche épaisse entière, pas de friture. Pas d\'huile de palme ni de coco. Éviter les margarines.'],
      ['no', 'Pas de mayonnaise ni de ketchup. Éviter les bouillons cubes, les aliments déshydratés et la sauce soja.'],
      ['no', 'Éviter les poissons fumés, en tranches ou panés industriels, le surimi, le tarama, les quenelles, les pâtés et terrines.'],
    ],
  },
];

export const RESTAURANTS = [
  { name: 'Libanais', icon: '🧆', avoid: 'Le pain blanc (pita, pain lavash…) et les chaussons épinards ou fromage.', choose: 'Tous les légumes des mezze (aubergine, tomates, poivrons, taboulé libanais) + riz, sarrasin ou boulghour ± brochettes de poisson ou falafels.' },
  { name: 'Indien', icon: '🍛', avoid: 'Le pain et les naans.', choose: 'Poisson grillé ou curry de légumes. Beaucoup de légumes en plus des féculents : dahl de lentilles, riz.' },
  { name: 'Italien', icon: '🍝', avoid: 'Le parmesan, le jambon. Pas de mozzarella le soir.', choose: 'Pâtes aux légumes sans parmesan. Pizza aux légumes ± mozzarella (le midi seulement).' },
  { name: 'Japonais', icon: '🍣', avoid: 'Le riz à sushi (makis, sushis) et les fritures (tempura).', choose: 'Riz blanc vapeur + salade de chou + tous les autres légumes + poisson cru (sashimi) ou brochette de poisson.' },
  { name: 'Chinois, asiatique', icon: '🥢', avoid: 'Les fritures, raviolis, dim sum, gyoza, le riz cantonais, les sauces caramélisées et aigres-douces.', choose: 'Riz blanc + chop suey de légumes, nouilles sautées aux légumes, brochettes de poisson grillé.' },
  { name: 'Saladerie', icon: '🥗', avoid: 'Le fromage, le jambon, le pain ou équivalent.', choose: 'Une base de féculent, ou 2 petites salades pour avoir légumes + féculent : quelques crudités + légumes cuits, des légumineuses.' },
];

export const FLOURS = [
  { level: 'bas', name: 'IG bas — à privilégier', items: [
    ['Banane verte', 15], ['Lupin', 15], ['Caroube', 15], ['Noisette', 20], ['Amande', 20], ['Pois cassés (petits pois)', 25], ['Soja', 25],
    ['Lentille verte', 30], ["Orge mondé (orge non transformée)", 30], ['Lentilles brunes et jaunes', 35], ['Coco', 35], ['Pois chiche', 35], ['Souchet (amande de terre)', 35],
  ] },
  { level: 'moyen', name: 'IG moyen — possible de temps en temps', items: [
    ['Quinoa', 40], ['Petit épeautre, engrain (intégrale)', 40], ['Amarante', 40], ['Chanvre', 45], ['Teff', 45], ['Blé intégral T150', 45], ['Épeautre intégrale', 45],
    ['Farro, amidonnier (intégrale)', 45], ['Kamut intégrale', 45], ["Avoine", 50], ['Patate douce', 50], ['Sarrasin, blé noir (intégrale)', 50], ['Seigle intégrale', 50],
    ['Fonio', 55], ['Pépins de raisin', 55], ['Blé complet T130', 60],
  ] },
  { level: 'eleve', name: 'IG élevé — à proscrire', items: [
    ['Blé semi-complet T110', 65], ['Châtaigne, marron', 65], ['Épeautre raffinée', 65], ['Sorgho', 65], ['Maïs', 70], ['Millet', 70], ['Riz complet', 75],
    ['Fécule de maïs (Maïzena)', 85], ['Manioc, tapioca', 85], ['Blé blanc T45', 85], ['Arrow-root', 95], ['Riz raffiné', 95],
  ] },
];

export const FLOUR_NOTES = [
  'Farine de châtaigne : citée dans la recette du cake mais classée IG élevé — les recettes de l\'appli utilisent la poudre de noisette ou d\'amande. À confirmer avec ta nutritionniste.',
  'Millet : la farine est à IG élevé, mais les graines de millet cuites font partie des féculents conseillés.',
];

export const NUTRI_TIPS = [
  'Pâtes type bao avec une farine à IG bas, cuites à la vapeur.',
  "Pâtes maison avec flocons d'avoine, son d'avoine… et fromage blanc.",
  'Pâte brisée pour quiche ou tarte salée avec une farine à IG bas, du yaourt grec et un œuf à la place du beurre.',
  'Crêpes à IG bas : flocons d\'avoine ou farine de sarrasin ou d\'amande + son d\'avoine, œuf ± 1 yaourt nature ou lait demi-écrémé (ou laitage végétal), quelques fruits secs ; battre avec un peu de lait et cuire à la poêle.',
  'Mousse de fruits : blancs d\'œufs battus en neige avec un peu de sucre de canne complet, et un coulis de fruits maison (fruits cuits + agar-agar) incorporé à froid. Au frigo.',
];

/* ---------------- Rappels du journal (mots repérés dans ce qui est noté) ---------------- */
// slots : repas concernés (absent = tous). Les textes restent doux : ce sont des repères, pas des interdits.
export const CHECKS = [
  { id: 'pain', re: 'pains?|baguette|naans?|pitas?|lavash|tartines?|toasts?|sandwichs?|burgers?|wraps?|croutons?|pain de mie|biscottes?', slots: ['dejeuner', 'diner'], msg: 'Pas de pain ni équivalent au déjeuner et au dîner : un féculent à la place.' },
  { id: 'pdt', re: 'pommes? de terre|patates?(?! douces?)|frites|potatoes|chips|puree(?! de (patate douce|butternut|celeri|carottes?|potiron|courge|legumes))|gratin dauphinois|tartiflette|sushis?|makis?|california|riz cantonais', msg: 'Pommes de terre et riz à sushi : IG élevé, à éviter.' },
  { id: 'fromage-gras', re: 'camembert|brie|comte|emmental|parmesan|gouda|roquefort|edam|raclette|reblochon|cheddar|tomme|morbier|munster|cantal|gruyere|mimolette|kiri|philadelphia|fromage (rape|fondu)|bleu d', msg: 'Pas de fromage gras pour l\'instant (ni triple crème).' },
  { id: 'fromage-soir', re: 'feta|mozza(rella)?|crottin|buche|chevre(?! frais)|brebis(?! frais)|fromage(?! (blanc|frais))', slots: ['diner'], msg: 'Pas de fromage le soir (le matin ou le midi seulement).' },
  { id: 'friture', re: 'frits?|frites?\\b|friture|panes?|panees?|beignets?|tempura|nuggets?|cordons? bleus?|gyozas?|nems?|samoussas?|dim sum|raviolis? chinois', msg: 'Pas de friture ni de pané.' },
  { id: 'sauces', re: 'mayo(nnaise)?|ketchup|sauce soja|soja sauce|aigre.?doux|caramelise', msg: 'Pas de mayonnaise, ketchup, sauce soja ni sauces caramélisées.' },
  { id: 'transforme', re: 'jambon|charcuterie|saucisses?(?! vegetales?)|saucisson|lardons?|chorizo|bacon|fumee?s?|surimi|tarama|pates? de campagne|terrines?|knackis?|quenelles?|rillettes', msg: 'Poissons fumés, surimi, charcuterie et produits transformés : à éviter.' },
  { id: 'viande', re: 'poulet|boeuf|porc|dinde|veau|agneau|canard|viande|kebab|steak(?! (de thon|de saumon|vegetal|de soja))', msg: 'Tu ne manges pas de viande : poisson ou œufs à la place.' },
  { id: 'reconstitue', re: 'steak (vegetal|vegetarien|de soja|vegan)|saucisses? vegetales?|nuggets? vegetaux|tempeh|galettes? vegetales? industrielles?', msg: 'Pas de protéines végétales reconstituées ni de tempeh : céréale + légumineuse à la place.' },
  { id: 'boissons', re: 'jus|sodas?|coca|ice tea|limonade|sirops?|orangina|eau aromatisee', msg: 'Pas de jus, sodas, ice tea ni sirops : eau, thé, tisane, café.' },
  { id: 'alcool', re: 'vins?|bieres?|alcool|aperitif|apero|cocktails?|whisky|rhum|vodka|champagne|cidre|vin rose|rose (pamplemousse|bouteille|verre)', msg: 'Alcool : zéro ou le minimum possible.' },
  { id: 'sucre', re: 'croissants?|pains? au chocolat|brioches?|viennoiseries?|pain au lait|gateaux?|patisseries?|biscuits?|bonbons?|muesli|granola|nutella|pate a tartiner|cereales sucrees', msg: 'Viennoiseries, pâtisseries, biscuits, céréales sucrées : à éviter (sucres à IG élevé).' },
  { id: 'fruits-seches', re: 'dattes?|figues? seches?|abricots? secs?|raisins? secs?|pruneaux?|cranberries', msg: 'Fruits séchés : en très petite quantité.' },
  { id: 'beurre-creme', re: 'beurre(?! (d.amande|de cacahuete|de noix|d.oleagineux))|creme fraiche|a la creme|sauce creme|creme epaisse', slots: ['dejeuner', 'diner', 'collation'], msg: 'Pas de cuisine au beurre ni à la crème : huile végétale ou crème végétale (1 c. à s.).' },
];

export const ANIMAL_RE = 'poissons?|saumon|cabillaud|colin|lieu|thon|bonite|eglefin|dorade|daurade|sole|merlu|truite|bar|loup|merlan|sardines?|hareng|maquereaux?|crevettes?|gambas|moules|fruits de mer|calamars?|saint.jacques|sashimis?|oeufs?|omelette|frittata|shakshuka';
export const TOFU_RE = 'tofu';
export const VEG_RE = 'legumes?|salades?|crudites|tomates?|courgettes?|ratatouille|soupe|veloute|poelee|haricots verts|brocolis?|epinards?|carottes?|choux?|chou.fleur|poireaux?|champignons?|aubergines?|poivrons?|concombre|radis|fenouil|butternut|potiron|courge|betteraves?|endives?|mache|roquette|avocat|asperges?|artichauts?|petits pois|navets?|celeri|blettes?|kale|gombos?|chop suey|mezze|taboule|piperade|gaspacho|germes|pousses';

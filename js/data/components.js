// Préparations de base, assemblées dans les assiettes. Ce sont elles qu'on cuisine le dimanche (batch).
// Quantités pour UNE portion (crues). Les temps sont indicatifs : chaque étape dit à quoi ça doit ressembler.
// phase : ordre de la séance du dimanche (long = casseroles longues, four, feu = poêle/casserole,
//         froid = sans cuisson, dessert).
// keeps : jours de conservation au frigo ; freeze : se congèle ; fresh : à faire le jour même, même en batch.
// role : feculent | legumineuse | legume | sauce | proteine | dessert.

const C = (id, name, phase, role, ing, steps, o = {}) => ({ id, name, phase, role, ing, steps, keeps: 4, freeze: false, ...o });

export const PHASES = [
  { id: 'long', name: 'Les cuissons longues (casseroles)', tip: 'Lance-les en premier : elles cuisent pendant que tu prépares le reste.' },
  { id: 'four', name: 'Le four (200 °C)', tip: 'Préchauffe le four et enfourne plusieurs plaques à la fois.' },
  { id: 'feu', name: 'Sur le feu (poêle, casserole)', tip: '' },
  { id: 'froid', name: 'Sans cuisson', tip: 'Pendant que le reste cuit.' },
  { id: 'dessert', name: 'Desserts et collations', tip: '' },
];

export const COMPONENTS = [
  /* ---------- Féculents ---------- */
  C('quinoa', 'Quinoa', 'long', 'feculent', [['quinoa', 55]], [
    'Rince le quinoa dans une passoire fine.',
    "Mets-le dans 2 fois son volume d'eau salée, porte à ébullition puis baisse le feu et couvre.",
    "Compte 12 à 15 min : c'est cuit quand les grains sont translucides avec un petit filament blanc. S'il reste de l'eau, égoutte ; s'il n'y en a plus et que ça croque encore, ajoute un peu d'eau chaude.",
  ], { freeze: true }),
  C('riz-complet', 'Riz complet', 'long', 'feculent', [['riz-complet', 55]], [
    'Rince le riz.',
    "Plonge-le dans un grand volume d'eau bouillante salée (comme des pâtes).",
    "Compte 25 à 35 min selon le paquet : il doit être tendre mais garder un peu de tenue. Goûte, puis égoutte.",
  ], { freeze: true }),
  C('riz-camargue', 'Riz rouge de Camargue', 'long', 'feculent', [['riz-camargue', 55]], [
    "Plonge le riz dans un grand volume d'eau bouillante salée.",
    'Compte 35 à 45 min : il reste légèrement croquant, c\'est normal. Goûte avant d\'égoutter.',
  ], { freeze: true }),
  C('boulgour', 'Boulghour', 'long', 'feculent', [['boulgour', 55]], [
    "Verse le boulghour dans 2 fois son volume d'eau bouillante salée.",
    "Couvre et laisse à feu très doux 10 à 12 min, jusqu'à ce que l'eau soit absorbée.",
    'Hors du feu, laisse gonfler 5 min à couvert puis égraine à la fourchette.',
  ], { freeze: true }),
  C('semoule', 'Semoule complète', 'froid', 'feculent', [['semoule', 55], ['huile-olive', 0.25]], [
    "Verse sur la semoule le même volume d'eau bouillante salée, couvre 5 min.",
    "Égraine à la fourchette avec un filet d'huile d'olive.",
  ], { freeze: true }),
  C('millet', 'Millet', 'long', 'feculent', [['millet', 55]], [
    'Rince le millet.',
    "Mets-le dans 2,5 fois son volume d'eau salée, porte à ébullition, couvre et laisse 20 min à feu doux.",
    "Laisse gonfler 5 min hors du feu : les grains doivent être tendres et légèrement collants. Ajoute de l'eau chaude si besoin.",
  ], { freeze: true }),
  C('sarrasin', 'Sarrasin', 'long', 'feculent', [['sarrasin', 55]], [
    "Mets le sarrasin dans 2 fois son volume d'eau bouillante salée.",
    'Compte 10 à 12 min : il doit être tendre sans se défaire. Égoutte.',
  ], { freeze: true }),
  C('orge', 'Orge mondé', 'long', 'feculent', [['orge', 55]], [
    "Si possible, fais-le tremper la veille dans de l'eau froide.",
    "Cuis-le dans un grand volume d'eau salée 40 à 50 min (30 min s'il a trempé) : il doit être tendre et un peu élastique. Égoutte.",
  ], { freeze: true }),
  C('pates', 'Pâtes complètes', 'feu', 'feculent', [['pates', 55]], [
    "Cuis les pâtes dans un grand volume d'eau bouillante salée, le temps du paquet. Goûte : elles doivent rester un peu fermes.",
  ], { fresh: true, keeps: 2 }),
  C('patate-douce', 'Patate douce rôtie', 'four', 'feculent', [['patate-douce', 170], ['huile-olive', 0.5], ['paprika', 0.25]], [
    "Coupe la patate douce en cubes (avec la peau bien lavée, c'est très bien).",
    "Mélange avec l'huile et le paprika, étale sur une plaque.",
    '25 à 35 min à 200 °C en remuant à mi-cuisson : la pointe du couteau doit entrer sans résister.',
  ]),
  C('galette-sarrasin', 'Galette de sarrasin', 'feu', 'feculent', [['galette-sarrasin', 1]], [
    'Réchauffe la galette 1 à 2 min par face dans une poêle chaude, sans matière grasse.',
  ], { fresh: true, keeps: 7 }),

  /* ---------- Légumineuses ---------- */
  C('lentilles-vertes', 'Lentilles vertes', 'long', 'legumineuse', [['lentilles-vertes', 50], ['oignon', 0.25]], [
    'Rince les lentilles. Mets-les dans 3 fois leur volume d\'eau froide non salée avec un morceau d\'oignon.',
    "Porte à frémissement (pas à gros bouillons) et compte 20 à 30 min : elles sont prêtes quand elles sont tendres mais encore entières. Ajoute de l'eau chaude si elles ne sont plus couvertes.",
    'Sale seulement en fin de cuisson, puis égoutte.',
  ], { freeze: true }),
  C('dahl', 'Dahl de lentilles corail', 'long', 'legumineuse', [['lentilles-corail', 50], ['oignon', 0.25], ['ail', 0.5], ['gingembre', 3], ['tomates-concassees', 60], ['curry', 0.5], ['curcuma', 0.25], ['huile-colza', 0.5], ['lait-coco', 0.5]], [
    "Fais revenir l'oignon, l'ail et le gingembre hachés dans l'huile 2 min avec les épices.",
    "Ajoute les lentilles rincées, les tomates et 4 fois le volume des lentilles en eau (pour 100 g de lentilles : 400 ml d'eau).",
    "Laisse cuire à feu doux en remuant souvent. Compte 20 à 30 min : c'est prêt quand les lentilles se défont en purée. Si ça épaissit ou attache avant, ajoute de l'eau chaude par petits verres — c'est normal d'en ajouter beaucoup.",
    'Hors du feu, ajoute le lait de coco, sale et goûte.',
  ], { freeze: true }),
  C('pois-chiches', 'Pois chiches', 'froid', 'legumineuse', [['pois-chiches', 100]], [
    "Rince et égoutte les pois chiches en boîte.",
  ], { keeps: 3 }),
  C('pois-chiches-rotis', 'Pois chiches rôtis aux épices', 'four', 'legumineuse', [['pois-chiches', 100], ['huile-olive', 0.5], ['cumin', 0.25], ['paprika', 0.25]], [
    'Rince, égoutte et sèche bien les pois chiches dans un torchon.',
    "Mélange avec l'huile et les épices, étale sur une plaque.",
    '25 à 30 min à 200 °C en secouant la plaque : ils doivent être dorés et croustillants. Ils se ramollissent un peu au frigo, c\'est normal.',
  ]),
  C('haricots-rouges', 'Haricots rouges', 'froid', 'legumineuse', [['haricots-rouges', 100]], [
    'Rince et égoutte les haricots en boîte.',
  ], { keeps: 3 }),
  C('flageolets', 'Flageolets', 'froid', 'legumineuse', [['flageolets', 100]], [
    'Rince et égoutte les flageolets en boîte.',
  ], { keeps: 3 }),
  C('haricots-blancs-tomate', 'Haricots blancs à la tomate', 'feu', 'legumineuse', [['haricots-blancs', 100], ['tomates-concassees', 100], ['oignon', 0.25], ['ail', 0.5], ['huile-olive', 0.5], ['herbes-provence', 0.25]], [
    "Fais revenir l'oignon et l'ail dans l'huile.",
    'Ajoute les tomates et les herbes, laisse mijoter 15 min à feu doux.',
    'Ajoute les haricots rincés, réchauffe 5 min. Si la sauce est trop épaisse, un peu d\'eau.',
  ], { freeze: true }),
  C('chili', 'Chili sin carne', 'feu', 'legumineuse', [['haricots-rouges', 100], ['tomates-concassees', 150], ['oignon', 0.5], ['poivron', 0.5], ['carotte', 0.5], ['ail', 0.5], ['cumin', 0.5], ['paprika', 0.5], ['huile-olive', 0.5]], [
    "Fais revenir l'oignon, l'ail, le poivron et la carotte en petits dés dans l'huile 5 min.",
    'Ajoute les épices, puis les tomates et un demi-verre d\'eau. Laisse mijoter 20 min à feu doux.',
    "Ajoute les haricots rincés et cuis encore 10 min. La sauce doit napper : ajoute de l'eau si elle attache.",
  ], { freeze: true }),
  C('falafels', 'Falafels au four', 'four', 'legumineuse', [['pois-chiches', 110], ['oignon', 0.25], ['ail', 0.5], ['persil', 0.15], ['coriandre', 0.15], ['cumin', 0.5], ['farine-pois-chiche', 10], ['huile-olive', 0.5]], [
    "Mixe grossièrement les pois chiches égouttés avec l'oignon, l'ail, les herbes, le cumin, le sel et la farine de pois chiche : la pâte doit se tenir quand tu la presses. Trop collante, ajoute un peu de farine.",
    "Forme des petites galettes, pose-les sur une plaque, badigeonne d'huile.",
    '20 à 25 min à 200 °C en les retournant à mi-cuisson : elles doivent être bien dorées.',
  ], { freeze: true }),
  C('galettes-quinoa', 'Galettes quinoa-millet', 'four', 'legumineuse', [['quinoa', 25], ['millet', 25], ['lentilles-corail', 15], ['oeuf', 0.5], ['carotte', 0.5], ['oignon', 0.15], ['cumin', 0.25], ['huile-olive', 0.5]], [
    "Cuis ensemble quinoa, millet et lentilles corail dans 3 fois leur volume d'eau salée, 15 à 20 min à couvert, jusqu'à ce que l'eau soit absorbée. Laisse tiédir.",
    "Mélange avec l'œuf battu, la carotte râpée, l'oignon haché et le cumin. Forme des galettes bien serrées.",
    "Pose-les sur une plaque huilée, 20 min à 200 °C en les retournant : dorées et fermes.",
  ], { freeze: true }),
  C('edamame', 'Edamame', 'feu', 'legumineuse', [['edamame', 90]], [
    "Plonge les edamame surgelés 4 à 5 min dans l'eau bouillante salée, égoutte.",
  ], { keeps: 3, freeze: true }),

  /* ---------- Légumes ---------- */
  C('legumes-rotis', 'Légumes rôtis (courgette, poivron, aubergine)', 'four', 'legume', [['courgette', 0.5], ['poivron', 0.5], ['aubergine', 0.3], ['oignon-rouge', 0.25], ['huile-olive', 0.75], ['herbes-provence', 0.25]], [
    "Coupe les légumes en gros cubes, mélange avec l'huile et les herbes.",
    "Étale-les sur une plaque sans trop les serrer (sinon ils cuisent à l'eau).",
    '30 à 40 min à 200 °C en remuant à mi-cuisson : tendres et dorés sur les bords.',
  ], { freeze: true }),
  C('ratatouille', 'Ratatouille', 'feu', 'legume', [['courgette', 0.5], ['aubergine', 0.3], ['poivron', 0.5], ['oignon', 0.5], ['ail', 0.5], ['tomates-concassees', 120], ['huile-olive', 0.75], ['herbes-provence', 0.25]], [
    "Fais revenir l'oignon et l'ail dans l'huile, ajoute l'aubergine et le poivron en dés, 10 min.",
    'Ajoute la courgette, les tomates et les herbes. Couvre et laisse mijoter 30 à 40 min à feu doux en remuant de temps en temps.',
    'Les légumes doivent être fondants. Trop liquide : finis sans couvercle.',
  ], { freeze: true }),
  C('carottes-cumin', 'Carottes rôties au cumin', 'four', 'legume', [['carotte', 2], ['huile-olive', 0.5], ['cumin', 0.25]], [
    "Coupe les carottes en bâtonnets, mélange avec l'huile et le cumin.",
    '25 à 35 min à 200 °C : tendres et légèrement caramélisées.',
  ]),
  C('butternut-rotie', 'Butternut rôtie', 'four', 'legume', [['butternut', 220], ['huile-olive', 0.5], ['paprika', 0.25]], [
    "Coupe la courge en cubes (pas besoin d'éplucher si elle est bio), mélange avec l'huile et le paprika.",
    '30 à 35 min à 200 °C : la pointe du couteau entre sans forcer.',
  ], { freeze: true }),
  C('chou-fleur-roti', 'Chou-fleur rôti au curcuma', 'four', 'legume', [['chou-fleur', 220], ['huile-olive', 0.5], ['curcuma', 0.25]], [
    "Détaille le chou-fleur en petits bouquets, mélange avec l'huile et le curcuma.",
    '25 à 30 min à 200 °C : doré sur les bords, encore un peu ferme au cœur.',
  ]),
  C('brocoli', 'Brocoli vapeur', 'feu', 'legume', [['brocoli', 220]], [
    'Détaille le brocoli en bouquets.',
    "Cuis-le à la vapeur (ou dans l'eau bouillante) 6 à 8 min : vert vif et encore un peu croquant.",
    "Passe-le sous l'eau froide s'il est pour plus tard : il garde sa couleur.",
  ], { keeps: 3, freeze: true }),
  C('haricots-verts', 'Haricots verts', 'feu', 'legume', [['haricots-verts', 200]], [
    "Cuis les haricots verts à la vapeur ou dans l'eau bouillante salée : 8 à 12 min (surgelés : voir le paquet). Ils doivent rester un peu croquants.",
  ], { keeps: 3, freeze: true }),
  C('poireaux-fondus', 'Poireaux fondus', 'feu', 'legume', [['poireau', 1], ['huile-olive', 0.5]], [
    'Émince les poireaux et rince-les bien.',
    "Cuis-les à couvert à feu doux avec l'huile et 3 c. à s. d'eau, 15 à 20 min : fondants et sans coloration.",
  ], { keeps: 3, freeze: true }),
  C('epinards', "Épinards à l'ail", 'feu', 'legume', [['epinards', 180], ['ail', 0.5], ['huile-olive', 0.5]], [
    "Fais tomber les épinards dans une poêle avec l'huile et l'ail, 2 à 4 min (surgelés : un peu plus, jusqu'à ce que l'eau s'évapore).",
  ], { keeps: 2, fresh: true }),
  C('champignons', 'Champignons poêlés', 'feu', 'legume', [['champignons', 150], ['echalote', 0.5], ['huile-olive', 0.5], ['persil', 0.1]], [
    "Fais revenir les champignons émincés à feu vif dans l'huile 8 à 10 min, jusqu'à ce qu'ils aient rendu leur eau et dorent.",
    "Ajoute l'échalote et le persil hachés 1 min.",
  ], { keeps: 3 }),
  C('fenouil-braise', 'Fenouil braisé', 'feu', 'legume', [['fenouil', 1], ['huile-olive', 0.5]], [
    "Coupe le fenouil en lamelles, fais-le dorer 5 min dans l'huile.",
    "Ajoute un fond d'eau, couvre et laisse 20 à 25 min à feu doux : fondant.",
  ], { keeps: 3 }),
  C('legumes-couscous', 'Légumes de couscous', 'long', 'legume', [['carotte', 1], ['courgette', 0.5], ['navet', 0.5], ['oignon', 0.25], ['tomates-concassees', 80], ['ras-el-hanout', 0.5], ['huile-olive', 0.5]], [
    "Fais revenir l'oignon dans l'huile avec le ras el hanout.",
    "Ajoute carottes et navets en morceaux, les tomates, et couvre d'eau à hauteur. 20 min à petits bouillons.",
    'Ajoute la courgette et cuis encore 10 à 15 min : tous les légumes doivent être tendres.',
  ], { freeze: true }),
  C('veloute-butternut', 'Velouté de butternut', 'long', 'legume', [['butternut', 250], ['oignon', 0.25], ['huile-olive', 0.5]], [
    "Fais revenir l'oignon dans l'huile, ajoute la courge en cubes.",
    "Couvre d'eau à hauteur, cuis 20 à 25 min : les morceaux s'écrasent à la fourchette.",
    "Mixe en ajoutant de l'eau jusqu'à la texture qui te plaît. Sale, poivre.",
  ], { freeze: true }),
  C('soupe-legumes', 'Soupe de légumes', 'long', 'legume', [['poireau', 0.5], ['carotte', 1], ['courgette', 0.5], ['celeri-rave', 60], ['huile-olive', 0.5]], [
    "Coupe les légumes en morceaux, fais-les revenir 5 min dans l'huile.",
    "Couvre d'eau, cuis 25 à 30 min : tout doit être très tendre.",
    "Mixe (ou laisse en morceaux), ajuste avec de l'eau, sale et poivre.",
  ], { freeze: true }),
  C('chou-rouge', 'Salade de chou rouge et pomme', 'froid', 'legume', [['chou-rouge', 120], ['pomme', 0.25], ['citron', 0.15]], [
    'Émince finement le chou rouge, râpe la pomme, arrose de citron.',
    "Garde la vinaigrette à part jusqu'au repas : la salade reste croquante plusieurs jours.",
  ]),
  C('carottes-rapees', 'Carottes râpées au citron', 'froid', 'legume', [['carotte', 1.5], ['citron', 0.25]], [
    'Râpe les carottes, arrose de citron. Assaisonne au moment de manger.',
  ], { keeps: 3 }),
  C('crudites', 'Crudités du jour (tomate, concombre, radis)', 'froid', 'legume', [['tomate', 1], ['concombre', 0.25], ['radis', 40]], [
    "Coupe les légumes au moment du repas. Tomate : la nutritionniste conseille d'enlever la peau et les pépins si tu digères mal.",
  ], { fresh: true, keeps: 1 }),
  C('salade-verte', 'Mâche ou pousses d\'épinard', 'froid', 'legume', [['mache', 50]], [
    'Lave et essore la salade au moment du repas.',
  ], { fresh: true, keeps: 2 }),

  /* ---------- Sauces ---------- */
  C('sauce-tomate', 'Sauce tomate maison', 'feu', 'sauce', [['tomates-concassees', 100], ['oignon', 0.25], ['ail', 0.5], ['huile-olive', 0.5], ['basilic', 0.1]], [
    "Fais revenir l'oignon et l'ail dans l'huile.",
    'Ajoute les tomates, laisse mijoter 20 min à feu doux à découvert.',
    'Ajoute le basilic à la fin, sale et poivre.',
  ], { keeps: 5, freeze: true }),
  C('vinaigrette', 'Vinaigrette maison', 'froid', 'sauce', [['huile-colza', 1], ['vinaigre', 1], ['moutarde', 0.25]], [
    'Dans un bocal : la moutarde, le vinaigre, sel, poivre, puis l\'huile. Ferme et secoue.',
  ], { keeps: 7 }),
  C('sauce-yaourt', 'Sauce yaourt-herbes', 'froid', 'sauce', [['yaourt-grec', 40], ['citron', 0.1], ['ciboulette', 0.1]], [
    'Mélange le yaourt grec avec le citron, la ciboulette ciselée, sel et poivre.',
  ], { keeps: 3 }),
  C('houmous', 'Houmous maison', 'froid', 'legumineuse', [['pois-chiches', 60], ['tahini', 8], ['citron', 0.15], ['ail', 0.25], ['huile-olive', 0.25], ['cumin', 0.1]], [
    "Mixe les pois chiches avec le tahini, le citron, l'ail, le cumin et l'huile.",
    "Ajoute de l'eau froide cuillère par cuillère jusqu'à une texture lisse.",
  ]),

  /* ---------- Protéines préparées à l'avance ---------- */
  C('oeufs-durs', 'Œufs durs', 'long', 'proteine', [['oeuf', 2]], [
    "Plonge les œufs dans l'eau bouillante, 10 min.",
    "Refroidis-les dans l'eau froide et garde-les dans leur coquille au frigo.",
  ], { keeps: 5 }),

  /* ---------- Desserts, collations, petits-déjeuners ---------- */
  C('cake-ig-bas', 'Cake à IG bas (1 tranche)', 'dessert', 'dessert', [['poudre-noisette', 13], ['son-avoine', 5], ['oeuf', 0.375], ['yaourt-grec', 19], ['banane', 0.25], ['noix', 4], ['cannelle', 0.1], ['levure-chimique', 0.125]], [
    'Pour un cake de 8 tranches : 100 g de poudre de noisette (ou d\'amande), 40 g de son d\'avoine, 3 œufs, 150 g de yaourt grec, 2 bananes bien mûres écrasées, 30 g de noix concassées (ou 2 carrés de chocolat noir en morceaux), cannelle ou zeste de citron, 1 sachet de levure.',
    'Mélange tout, verse dans un moule à cake garni de papier cuisson.',
    "35 à 45 min à 180 °C : c'est cuit quand une lame plantée au centre ressort sèche.",
    'Se garde 5 jours au frigo ; les tranches se congèlent une par une.',
  ], { keeps: 5, freeze: true }),
  C('crepes-ig-bas', 'Crêpes à IG bas', 'dessert', 'dessert', [['flocons-avoine', 30], ['son-avoine', 5], ['oeuf', 1], ['yaourt', 0.5], ['lait', 40]], [
    "Mixe les flocons d'avoine en farine, ajoute le son, l'œuf, le yaourt et le lait : une pâte un peu épaisse.",
    'Cuis de petites crêpes épaisses dans une poêle antiadhésive chaude, 2 min par face.',
  ], { keeps: 2, freeze: true }),
  C('mousse-fruits', 'Mousse de fruits', 'dessert', 'dessert', [['fruits-rouges', 80], ['oeuf', 0.5], ['sucre-canne', 0.5], ['agar-agar', 0.1]], [
    "Cuis les fruits 10 min avec le sucre et l'agar-agar, mixe en coulis, laisse refroidir (sans prendre complètement).",
    "Monte les blancs en neige ferme et incorpore délicatement le coulis froid.",
    'Répartis en verrines, au frigo au moins 2 h.',
  ], { keeps: 2 }),
];

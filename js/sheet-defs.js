// Motherdough Sheets — definitions of the paper sheets moved into the app.
// Each item has a fixed key, so saved data stays linked even if a name is reworded.
(function () {
  'use strict';

  const LEAD_5_DAYS = 'Some items need 5 days to order — order on MONDAY, receive FRIDAY.';
  const item = (key, name) => ({ key, name });

  // ── ORDER SHEET ("Required from bakery") — FHK / STB / JHK ──
  const ORDER = {
    id: 'order',
    title: 'Order Sheet',
    subtitle: 'Shop orders from the bakery',
    icon: '🧾',
    kind: 'grid',
    stores: ['FHK', 'STB', 'JHK'],
    hasBakeryRole: true,              // the bakery opens it to pack & deliver
    dateLabel: 'Pack / receive date',
    dateOffsetDays: 1,                // orders are placed today for tomorrow
    names: {
      store:  [{ key: 'orderedBy', label: 'Ordered by' }],
      bakery: [{ key: 'packedBy', label: 'Packed by' }, { key: 'driver', label: 'Driver' }],
    },
    // by: who fills the column in. stores: only shown for these stores.
    columns: [
      { key: 'InStock',    label: 'In stock @ shop',  short: 'Stock',  by: 'store' },
      { key: 'Ordered',    label: 'Ordered',          short: 'Order',  by: 'store' },
      { key: 'OrderedBar', label: 'Ordered for BAR',  short: 'BAR',    by: 'store', stores: ['STB'] },
      { key: 'Packed',     label: 'Packed',           short: 'Packed', by: 'bakery' },
      { key: 'Driver',     label: 'Driver',           short: 'Driver', by: 'bakery' },
      { key: 'Received',   label: 'Received',         short: 'Recv',   by: 'store' },
      { key: 'NoCentral',  label: 'No central stock', short: 'None',   by: 'bakery', type: 'flag' },
    ],
    sections: [
      { title: 'Muffins', items: [
        item('muffin-lemon-poppyseed', 'Lemon Poppyseed'),
        item('muffin-blueberry', 'Blueberry'),
        item('muffin-breakfast-bran', 'Breakfast Bran'),
        item('banana-bread', 'Banana Bread'),
        item('mince-pie', 'Mince pie'),
      ]},
      { title: 'Brownies', items: [
        item('brownie-plain-70', 'Plain 70%'),
        item('brownie-hazelnut', 'Hazelnut'),
        item('brownie-cheesecake-berry', 'Cheesecake Berry Swirl'),
      ]},
      { title: 'Treats', items: [
        item('crostata-caramello', 'Crostata al Caramello'),
        item('sbrisolina', 'Sbrisolina'),
      ]},
      { title: 'Tiramisu & Pizza Dough', items: [
        item('tiramisu', 'Tiramisu'),
        item('pizza-dough-3pack', 'Pizza Dough (3-pack)'),
      ]},
      { title: 'Toasties', items: [
        item('toasties-loaves', 'Toasties (Loaves)'),
        item('toasties-ham', 'Ham'),
        item('toasties-tomato', 'Tomato'),
      ]},
      { title: 'Cinnamon Buns', items: [
        item('cream-cheese-cinnamon', 'Cream Cheese (Cinnamon Buns)'),
      ]},
      { title: 'Drinks / San Pellegrino / Juices', items: [
        item('tm-apple-juice', 'TM Apple Juice'),
        item('ginger-beer', 'Ginger Beer'),
        item('pomegranate-juice', 'Pomegranate Juice'),
        item('sp-aranciata-rossa', 'Aranciata Rossa (SP)'),
        item('sp-melograno', 'Melograno (SP)'),
        item('sp-prickly-pear', 'Prickly Pear Fico (SP)'),
        item('sp-peach-clementine-zero', 'Peach & Clementine ZERO (SP)'),
        item('sp-blood-orange-zero', 'Blood Orange ZERO (SP)'),
        item('water-still-500', 'Water Still 500ml'),
        item('water-still-1l', 'Water Still 1L'),
        item('water-sparkling-500', 'Water Sparkling 500ml'),
        item('water-sparkling-1l', 'Water Sparkling 1L'),
      ]},
      { title: 'Home Meals', items: [
        item('meal-parmigiana', 'Parmigiana di Melanzane — Meals'),
        item('meal-lasagne', 'Lasagne alla Bolognese — Meals'),
        item('meal-cannelloni', 'Cannelloni Spinach — Meals'),
        item('soup-lentil-sweet-potato', 'Soup — Red Lentil & Sweet Potato'),
        item('soup-minestrone', 'Soup — Minestrone Beef'),
        item('soup-broccoli-parmigiano', 'Soup — Broccoli & Parmigiano'),
        item('soup-butternut-apple', 'Soup — Butternut & Apple'),
        item('soup-pea-pancetta', 'Soup — Pea & Pancetta'),
      ]},
      { title: 'Purchases Required', items: [
        item('milk-darling-1l', 'Milk (Darling 1L)'),
        item('ice', 'Ice'),
        item('toilet-paper', 'Toilet Paper'),
        item('almond-milk', 'Almond Milk'),
        item('oat-milk', 'Oat Milk'),
        item('macadamia-milk', 'Macadamia Milk'),
        item('tooth-picks', 'Tooth picks'),
        item('rooibos-freshpak', 'Rooibos (Freshpak)'),
        item('red-espresso', 'Red Espresso'),
      ]},
      { title: 'Packaging', items: [
        item('cups-250', 'Cups 250ml'),
        item('lids-250', 'Lids 250ml'),
        item('cups-350', 'Cups 350ml'),
        item('lids-350', 'Lids 350ml'),
        item('serviettes', 'Serviettes'),
      ]},
      { title: 'Consumables', items: [
        item('bags-so20', 'SO20 Bags'),
        item('bags-so8', 'SO8 Bags'),
        item('bags-so4', 'SO4 Bags'),
        item('bags-duplex2', 'Duplex 2 Bags'),
        item('bags-freezer', 'Freezer Bags'),
        item('coffee-1kg', 'Coffee (1kg)'),
        item('coffee-decaf-250', 'Coffee Decaf (250g)'),
      ]},
      // Free-text rows for anything not on the list ("Other" on paper)
      { title: 'Other', other: true, items: [] },
    ],
  };

  // ── PANINI DAILY — checklist + order sheet ──
  const PANINI = {
    id: 'panini',
    title: 'Panini Daily',
    subtitle: 'Checklist & order — every day',
    icon: '🥪',
    kind: 'checklist',
    stores: ['STB', 'JHK'],
    other: true,
    dateLabel: 'Date',
    dateOffsetDays: 0,
    intro: 'Complete every day and share on the group. It is a checklist and an order sheet.',
    names: { store: [{ key: 'teamMember', label: 'Team member' }] },
    sections: [
      { title: 'Dairy', note: LEAD_5_DAYS, items: [
        item('butter', 'Butter'),
        item('fior-di-latte', 'Fior di latte balls'),
        item('filone-plain', 'Filone Plain'),
        item('filone-smoked', 'Filone Smoked'),
      ]},
      { title: 'Fresh Vegetables', items: [
        item('wild-rocket', 'Wild Rocket'),
        item('baby-spinach', 'Baby spinach'),
        item('roma-tomato', 'Roma tomato'),
        item('basil', 'Basil'),
      ]},
      { title: 'Focaccine Back-up', items: [item('focaccine', 'Focaccine')],
        counts: [{ key: 'focaccine-fridge', label: 'Fresh stock — units in fridge' },
                 { key: 'focaccine-freezer', label: 'Freezer stock — units in freezer' }] },
      { title: 'Semolina for Toasties', items: [item('semolina-toasties', 'Semolina')],
        counts: [{ key: 'semolina-fridge', label: 'Fresh stock — units in fridge' },
                 { key: 'semolina-freezer', label: 'Freezer stock — units in freezer' }] },
      { title: 'Bakery Prep', items: [
        item('cheese-mix-toasties', 'Cheese mix toasties'),
        item('chargrilled-vege-mix', 'Chargrilled vege mix'),
        item('grilled-zucchini', 'Grilled zucchini'),
        item('grilled-eggplant', 'Grilled eggplant'),
        item('fried-eggplant', 'Fried eggplant'),
        item('pesto-red', 'Pesto red'),
        item('pesto-green', 'Pesto green'),
        item('dijon-mustard', 'Dijon Mustard'),
      ]},
      { title: 'Meat: Whole', note: LEAD_5_DAYS, items: [
        item('cooked-ham', 'Cooked ham'),
        item('prosciutto-crudo-sliced', 'Prosciutto Crudo (sliced)'),
        item('salami', 'Salami'),
        item('corned-beef', 'Corned beef'),
        item('bresaola', 'Bresaola'),
      ]},
    ],
    madeToday: { title: 'Made on site today', items: [
      item('made-caprese', 'Caprese'),
      item('made-prosciutto', 'Prosciutto'),
      item('made-eggplant', 'Eggplant'),
      item('made-salami', 'Salami'),
      item('made-cooked-ham-veg', 'Cooked Ham Veg'),
      item('made-bresaola', 'Bresaola'),
    ]},
  };

  // ── PIZZA / BREAKFAST DAILY — checklist + order sheet ──
  const PIZZA = {
    id: 'pizza',
    title: 'Pizza / Breakfast Daily',
    subtitle: 'Checklist & order — every day',
    icon: '🍕',
    kind: 'checklist',
    stores: ['JHK'],
    other: true,
    dateLabel: 'Date',
    dateOffsetDays: 0,
    intro: 'Complete every day and share on the group. It is a checklist and an order sheet.',
    names: { store: [{ key: 'teamMember', label: 'Team member' }] },
    sections: [
      { title: 'Dairy — weekly', note: LEAD_5_DAYS, items: [
        item('bocconcini-plain', 'Bocconcini Plain'),
        item('bocconcini-smoked', 'Bocconcini smoked'),
        item('mozzarella-loaf', 'Mozzarella Loaf'),
        item('pecorino-romano', 'Pecorino Romano'),
        item('parmigiano', 'Parmigiano'),
        item('ricotta', 'Ricotta'),
        item('gorgonzola', 'Gorgonzola'),
      ]},
      { title: 'Dairy — every day', items: [
        item('cream-from-stb', 'Cream (from STB)'),
      ]},
      { title: 'Meat', note: LEAD_5_DAYS, items: [
        item('prosciutto-crudo', 'Prosciutto Crudo'),
        item('prosciutto-cotto', 'Prosciutto Cotto'),
        item('spicy-salami', 'Spicy Salami'),
        item('anchovies', 'Anchovies'),
        item('streaky-bacon', 'Streaky Bacon'),
        item('beef-bresaola', 'Beef Bresaola'),
        item('pork-mince', 'Pork Mince (Sundays)'),
      ]},
      { title: 'Bakery Prep', items: [
        item('pesto-red', 'Pesto red'),
      ]},
      { title: 'Vegetables', items: [
        item('shimeji', 'Shimeji'),
        item('olives', 'Olives'),
        item('broccolini', 'Broccolini'),
        item('baby-spinach', 'Baby Spinach'),
        item('avo', 'Avo'),
        item('baby-plum-tomato', 'Baby Plum Tomato'),
        item('capers-in-salt', 'Capers (in salt — WP order)'),
        item('semolina', 'Semolina'),
      ]},
      { title: 'Herbs', items: [
        item('italian-parsley', 'Italian parsley'),
        item('sicilian-oregano', 'Sicilian Oregano'),
        item('chilli-whole', 'Chilli (whole)'),
        item('dill', 'Dill'),
        item('chives', 'Chives'),
        item('fennel', 'Fennel'),
      ]},
      { title: 'Base Sauce', items: [
        item('evoo', 'Extra Virgin Olive Oil'),
        item('chilli-olive-oil', 'Chilli Olive Oil'),
        item('tomato-base', 'Tomato Base'),
      ]},
    ],
  };

  // ── APERÒ ORDER SHEET (BAR) — checklist + order sheet ──
  const APERO = {
    id: 'apero',
    title: 'Aperò Order Sheet',
    subtitle: 'Checklist & order — every day',
    icon: '🍸',
    kind: 'checklist',
    stores: ['BAR'],
    other: true,
    dateLabel: 'Date',
    dateOffsetDays: 0,
    intro: 'Complete every day and share on the group. It is a checklist and an order sheet.',
    names: { store: [{ key: 'teamMember', label: 'Team member' }] },
    sections: [
      { title: 'Dairy — Sunday', note: LEAD_5_DAYS, items: [
        item('bocconcini-plain', 'Bocconcini Plain'),
        item('bocconcini-smoked', 'Bocconcini smoked'),
        item('mozzarella-loaf', 'Mozzarella Loaf'),
        item('grana', 'Grana'),
        item('boerenkaas', 'Boerenkaas (Spotted Black, 450–500g wedge)'),
        item('gorgonzola', 'Gorgonzola'),
      ]},
      { title: 'Meat — whole items', items: [
        item('salami', 'Salami'),
        item('chili-salami', 'Chili Salami'),
        item('ham', 'Ham'),
        item('prosciutto-crudo', 'Prosciutto Crudo'),
      ]},
      { title: 'Oil', items: [
        item('red-wine-vinaigrette', 'Red Wine Vinaigrette'),
      ]},
      { title: 'Mini Toasties', items: [item('mini-toasties', 'Mini Toasties')],
        counts: [{ key: 'mini-toasties-fridge', label: 'Fresh stock — units in fridge' }] },
      { title: 'Vegetables', items: [
        item('olives', 'Olives (Willem)'),
        item('grapes', 'Grapes'),
        item('baby-spinach', 'Baby Spinach (main kitchen)'),
        item('red-onion', 'Red Onion (main kitchen)'),
        item('plum-tomato', 'Plum Tomato'),
        item('shimeji', 'Shimeji'),
        item('red-chilli', 'Red chilli'),
        item('salad-mix', 'Salad Mix'),
        item('lemons', 'Lemons'),
        item('oranges', 'Oranges'),
      ]},
      { title: 'Herbs', items: [
        item('italian-parsley', 'Italian parsley (main kitchen)'),
        item('basil', 'Basil'),
        item('marjoram', 'Marjoram (Willem / JHK)'),
        item('oregano', 'Oregano'),
      ]},
      { title: 'Preserve', items: [
        item('fig-chardonnay', 'Fig & Chardonnay'),
      ]},
      { title: 'Food', items: [
        item('gnocco-fritto', 'Gnocco Fritto (Marco)'),
        item('pizza-bases', 'Pizza Bases (Marco)'),
        item('taralli', 'Taralli'),
        item('lasagne-bolognese', 'Lasagne Bolognese'),
        item('parmigiana', 'Parmigiana di Melanzane'),
        item('spinach-cannelloni', 'Spinach Cannelloni'),
        item('spiced-nuts', 'Spiced nuts'),
        item('semifreddo', 'Semifreddo'),
      ]},
    ],
  };

  // ── EGG ON TOAST — breakfast prep for the next day (FHK) ──
  const EGG = {
    id: 'egg',
    title: 'Egg on Toast',
    subtitle: 'Breakfast prep for the next day',
    icon: '🍳',
    kind: 'grid',
    stores: ['FHK'],
    dateLabel: 'Prep date (today)',
    dateOffsetDays: 0,
    dateLine: 'prepFor',              // "Mon 14 Dec — prep for Tue 15 Dec"
    names: { store: [{ key: 'teamMember', label: 'Team member' }, { key: 'time', label: 'Time', type: 'time' }] },
    columns: [
      { key: 'InStock', label: 'In stock', short: 'In stock', by: 'store' },
      { key: 'Prep',    label: 'Prep',     short: 'Prep',     by: 'store' },
    ],
    // Egg count in the morning and at close (halves allowed, e.g. 3.5)
    extras: { title: 'Eggs', items: [
      { key: 'opening-egg', label: 'Opening egg' },
      { key: 'closing-egg', label: 'Closing egg' },
    ]},
    sections: [
      { title: 'Breakfast prep for the next day', items: [
        item('poach', 'Poach'),
        item('egg-custard', 'Egg Custard'),
        item('bacon', 'Bacon'),
        item('avo', 'Avo'),
        item('chive', 'Chive'),
        item('classic-white', 'Classic White'),
        item('seeded-whole', 'Seeded Whole'),
        item('mixed-cheese', 'Mixed Cheese'),
        item('butter', 'Butter'),
      ]},
    ],
  };

  // Order of the cards on the "Which sheet?" screen. 'packing' is the existing packing sheet.
  window.MD_SHEETS = {
    picker: [
      { id: 'packing', title: 'Packing Sheet', subtitle: 'Mix · Packed · Loaded · Received', icon: '📦' },
      ORDER, PANINI, PIZZA, APERO, EGG,
    ],
    byId: { order: ORDER, panini: PANINI, pizza: PIZZA, apero: APERO, egg: EGG },
  };
})();

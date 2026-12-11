// Seed content for the `articles` collection.
//
// Each document powers one wiki page at /article/<slug> and is also what the
// search box looks through (its title and summary are matched). The optional
// `infobox` is the "Item Information" panel from the design: a stack of tables,
// each with a heading and label/value rows. Articles without an infobox (e.g.
// guides) simply render the main column full-width.
//
// Shape:
//   {
//     slug, title, kind, active, accent,
//     image?, image_alt?,
//     summary,                       // intro paragraph + search summary
//     body: [ "paragraph", ... ],    // main column body
//     infobox: [ { heading, rows: [ { label, value }, ... ] }, ... ],
//   }
// `kind` is "item" or "category": search links items to /article/<slug> and
// categories to /category/<slug>, and shows the kind capitalised as a tag.
// `active` is the sidebar link to highlight. `accent` tints the infobox.
//
// A category with `layout: 'browse'` renders the browse page instead (filter
// tabs, featured blocks, subcategories and the About panel). Its extra fields:
//   total, tabs: [ { key, label, count } ],
//   featured: [ { name, slug, group, rarity, image? } ],   // slug -> /article/<slug>
//   subcategories: [ { name, href } ],
//   related: [ { label, href } ], see_also: [ { label, href } ],

const ARTICLES = [
  {
    slug: 'stone',
    title: 'Stone',
    kind: 'item',
    active: 'Blocks',
    accent: '#7a9454',
    summary:
      'Stone is the backbone of the Overworld — the grey rock that makes up most of the world below the surface.',
    body: [
      'Mine it with any pickaxe to collect cobblestone, or use a Silk Touch pickaxe to keep the smooth stone block itself.',
      'Smelting cobblestone in a furnace turns it back into stone, which then feeds a huge range of building and redstone recipes.',
    ],
    infobox: [
      { heading: 'General', rows: [
        { label: 'Type', value: 'Block' },
        { label: 'Rarity', value: 'Common' },
        { label: 'Renewable', value: 'Yes' },
        { label: 'Stack Size', value: '64' },
      ] },
      { heading: 'Block Properties', rows: [
        { label: 'Hardness', value: '1.5' },
        { label: 'Blast Resistance', value: '6' },
        { label: 'Tool', value: 'Pickaxe' },
        { label: 'Flammable', value: 'No' },
        { label: 'Transparent', value: 'No' },
      ] },
      { heading: 'Usage', rows: [
        { label: 'Fuel', value: 'No' },
        { label: 'Fuel Duration', value: 'N/A' },
        { label: 'Crafting Ingredient', value: 'Yes' },
      ] },
    ],
  },
  {
    slug: 'grass-block',
    title: 'Grass Block',
    kind: 'item',
    active: 'Blocks',
    accent: '#6e946a',
    summary:
      'The grass block is the green, living surface of most Overworld biomes and the first block almost every player walks on.',
    body: [
      'Grass slowly spreads to nearby dirt in the light, and reverts to dirt when a solid block covers it.',
      'Break it without Silk Touch and it drops plain dirt, so keep a Silk Touch tool handy if you want the block itself.',
    ],
    infobox: [
      { heading: 'General', rows: [
        { label: 'Type', value: 'Block' },
        { label: 'Rarity', value: 'Common' },
        { label: 'Renewable', value: 'Yes' },
        { label: 'Stack Size', value: '64' },
      ] },
      { heading: 'Block Properties', rows: [
        { label: 'Hardness', value: '0.6' },
        { label: 'Blast Resistance', value: '0.6' },
        { label: 'Tool', value: 'Shovel' },
        { label: 'Flammable', value: 'No' },
        { label: 'Transparent', value: 'No' },
      ] },
      { heading: 'Usage', rows: [
        { label: 'Fuel', value: 'No' },
        { label: 'Fuel Duration', value: 'N/A' },
        { label: 'Crafting Ingredient', value: 'No' },
      ] },
    ],
  },
  {
    slug: 'oak-log',
    title: 'Oak Log',
    kind: 'item',
    active: 'Blocks',
    accent: '#ac8c4f',
    summary:
      'Oak logs are the trunks of oak trees and one of the earliest, most useful resources you will gather.',
    body: [
      'Crafting a log into planks is the first step toward tools, a crafting table and almost everything else.',
      'Logs also work as a furnace fuel and can be stripped or placed sideways for building.',
    ],
    infobox: [
      { heading: 'General', rows: [
        { label: 'Type', value: 'Block' },
        { label: 'Rarity', value: 'Common' },
        { label: 'Renewable', value: 'Yes' },
        { label: 'Stack Size', value: '64' },
      ] },
      { heading: 'Block Properties', rows: [
        { label: 'Hardness', value: '2' },
        { label: 'Blast Resistance', value: '2' },
        { label: 'Tool', value: 'Axe' },
        { label: 'Flammable', value: 'Yes' },
        { label: 'Transparent', value: 'No' },
      ] },
      { heading: 'Usage', rows: [
        { label: 'Fuel', value: 'Yes' },
        { label: 'Fuel Duration', value: '15s' },
        { label: 'Crafting Ingredient', value: 'Yes' },
      ] },
    ],
  },
  {
    slug: 'diamond',
    title: 'Diamond',
    kind: 'item',
    active: 'Items',
    accent: '#718a75',
    summary:
      'Diamonds are a prized mineral used to craft the game’s most durable tools, weapons and armour.',
    body: [
      'They are found deep underground and must be mined with an iron pickaxe or better, or they break with no drop.',
      'Beyond gear, diamonds craft enchanting tables, jukeboxes and are the key ingredient in netherite upgrades.',
    ],
    infobox: [
      { heading: 'General', rows: [
        { label: 'Type', value: 'Item' },
        { label: 'Rarity', value: 'Rare' },
        { label: 'Renewable', value: 'No' },
        { label: 'Stack Size', value: '64' },
      ] },
      { heading: 'Usage', rows: [
        { label: 'Fuel', value: 'No' },
        { label: 'Crafting Ingredient', value: 'Yes' },
        { label: 'Enchantable', value: 'No' },
      ] },
    ],
  },
  {
    slug: 'creeper',
    title: 'Creeper',
    kind: 'item',
    active: 'Mobs',
    accent: '#6e946a',
    summary:
      'The creeper is a silent, hostile mob that creeps up on players and explodes, damaging both you and the terrain.',
    body: [
      'Creepers avoid daylight damage, so they linger into the day and surprise unwary builders.',
      'Defeat one and it drops gunpowder; a creeper killed by a skeleton’s arrow drops a music disc.',
    ],
    infobox: [
      { heading: 'General', rows: [
        { label: 'Type', value: 'Mob' },
        { label: 'Behaviour', value: 'Hostile' },
        { label: 'Health', value: '20 (×10)' },
        { label: 'Spawns In', value: 'Overworld' },
      ] },
      { heading: 'Combat', rows: [
        { label: 'Attack', value: 'Explosion' },
        { label: 'Drops', value: 'Gunpowder' },
        { label: 'Weakness', value: 'Daylight' },
      ] },
    ],
  },
  {
    slug: 'the-nether',
    title: 'The Nether',
    kind: 'item',
    active: '',
    accent: '#ad5a3c',
    image_alt: 'A Nether portal beside a lava lake',
    summary:
      'The Nether is a dangerous, lava-filled dimension of rare resources, reached by building and lighting a Nether portal.',
    body: [
      'Distances here are compressed: one block travelled in the Nether moves you eight in the Overworld, making it a fast-travel network.',
      'It is home to blaze rods, ancient debris, piglins and the fortress structures you will raid for brewing ingredients.',
    ],
    infobox: [
      { heading: 'General', rows: [
        { label: 'Type', value: 'Dimension' },
        { label: 'Access', value: 'Nether Portal' },
        { label: 'Time of Day', value: 'None' },
        { label: 'Added', value: 'Alpha 1.2.0' },
      ] },
    ],
  },
  {
    slug: 'cherry-grove',
    title: 'Cherry Grove',
    kind: 'item',
    active: 'Biomes',
    accent: '#c58fb0',
    summary:
      'Pink canopies, peaceful hills and a whole new palette — the cherry grove is one of the prettiest places to build.',
    body: [
      'Cherry trees drop cherry saplings and a full set of pink-tinted wood for building.',
      'Falling petal particles and bees make it a calm, decorative biome to call home.',
    ],
    infobox: [
      { heading: 'General', rows: [
        { label: 'Type', value: 'Biome' },
        { label: 'Dimension', value: 'Overworld' },
        { label: 'Temperature', value: 'Mild' },
        { label: 'Added', value: '1.20' },
      ] },
    ],
  },
  {
    slug: 'redstone',
    title: 'Redstone',
    kind: 'item',
    active: 'Redstone',
    accent: '#b5462f',
    summary:
      'Redstone is the game’s wiring — a dust that carries power to build circuits, contraptions and automation.',
    body: [
      'Place redstone dust to carry a signal, then drive it with levers, buttons, pressure plates or redstone torches.',
      'Combine it with pistons, hoppers and observers to build doors, farms and whole machines.',
    ],
    infobox: [
      { heading: 'General', rows: [
        { label: 'Type', value: 'Item / Dust' },
        { label: 'Rarity', value: 'Common' },
        { label: 'Renewable', value: 'Yes' },
        { label: 'Stack Size', value: '64' },
      ] },
      { heading: 'Usage', rows: [
        { label: 'Signal Range', value: '15 blocks' },
        { label: 'Crafting Ingredient', value: 'Yes' },
        { label: 'Fuel', value: 'No' },
      ] },
    ],
  },
  {
    slug: 'crafting',
    title: 'Crafting',
    kind: 'category',
    active: 'Crafting',
    accent: '#ad7b50',
    summary:
      'Crafting turns raw materials into tools, blocks and gear using a recipe grid — the heart of how you progress.',
    body: [
      'Your inventory has a 2×2 grid for simple recipes; a crafting table unlocks the full 3×3 grid for everything else.',
      'Recipes are shape-aware: the arrangement of ingredients matters as much as the ingredients themselves.',
      'Once you have unlocked a recipe, the recipe book can auto-arrange it for you from the materials you are carrying.',
    ],
    infobox: [],
  },
  {
    slug: 'enchanting',
    title: 'Enchanting',
    kind: 'category',
    active: 'Enchanting',
    accent: '#797d94',
    summary:
      'Enchanting spends experience and lapis lazuli to give your tools, weapons and armour powerful extra abilities.',
    body: [
      'An enchanting table surrounded by bookshelves offers higher-level enchantments.',
      'Can’t get the enchantment you want? Combine items and enchanted books on an anvil for finer control.',
    ],
    infobox: [],
  },
  {
    slug: 'oak-planks',
    title: 'Oak Planks',
    kind: 'item',
    active: 'Blocks',
    accent: '#ac8c4f',
    summary:
      'Oak planks are the wooden building block you get from crafting oak logs, and the starting material for most early tools and furniture.',
    body: [
      'Each oak log crafts into four oak planks, so a handful of logs is enough to start a shelter and a crafting table.',
    ],
    infobox: [
      { heading: 'General', rows: [
        { label: 'Type', value: 'Block' },
        { label: 'Rarity', value: 'Common' },
        { label: 'Renewable', value: 'Yes' },
        { label: 'Stack Size', value: '64' },
      ] },
      { heading: 'Block Properties', rows: [
        { label: 'Hardness', value: '2' },
        { label: 'Blast Resistance', value: '3' },
        { label: 'Tool', value: 'Axe' },
        { label: 'Flammable', value: 'Yes' },
        { label: 'Transparent', value: 'No' },
      ] },
      { heading: 'Usage', rows: [
        { label: 'Fuel', value: 'Yes' },
        { label: 'Fuel Duration', value: '15s' },
        { label: 'Crafting Ingredient', value: 'Yes' },
      ] },
    ],
  },
  {
    slug: 'cobblestone',
    title: 'Cobblestone',
    kind: 'item',
    active: 'Blocks',
    accent: '#797d94',
    summary:
      'Cobblestone is the rough grey block dropped by stone, and one of the most common building materials in the early game.',
    body: [
      'Smelting cobblestone in a furnace turns it into smooth stone, which is why the two blocks are linked in recipes.',
    ],
    infobox: [
      { heading: 'General', rows: [
        { label: 'Type', value: 'Block' },
        { label: 'Rarity', value: 'Common' },
        { label: 'Renewable', value: 'Yes' },
        { label: 'Stack Size', value: '64' },
      ] },
      { heading: 'Block Properties', rows: [
        { label: 'Hardness', value: '2' },
        { label: 'Blast Resistance', value: '6' },
        { label: 'Tool', value: 'Pickaxe' },
        { label: 'Flammable', value: 'No' },
        { label: 'Transparent', value: 'No' },
      ] },
      { heading: 'Usage', rows: [
        { label: 'Fuel', value: 'No' },
        { label: 'Fuel Duration', value: 'N/A' },
        { label: 'Crafting Ingredient', value: 'Yes' },
      ] },
    ],
  },
  {
    slug: 'dirt',
    title: 'Dirt',
    kind: 'item',
    active: 'Blocks',
    accent: '#8a6a45',
    summary:
      'Dirt is the brown soil found under grass and across much of the Overworld, and it is easy to dig up with a shovel.',
    body: [
      'Hoeing dirt turns it into farmland, ready for crops. Breaking a grass block without Silk Touch also drops dirt.',
    ],
    infobox: [
      { heading: 'General', rows: [
        { label: 'Type', value: 'Block' },
        { label: 'Rarity', value: 'Common' },
        { label: 'Renewable', value: 'Yes' },
        { label: 'Stack Size', value: '64' },
      ] },
      { heading: 'Block Properties', rows: [
        { label: 'Hardness', value: '0.5' },
        { label: 'Blast Resistance', value: '0.5' },
        { label: 'Tool', value: 'Shovel' },
        { label: 'Flammable', value: 'No' },
        { label: 'Transparent', value: 'No' },
      ] },
      { heading: 'Usage', rows: [
        { label: 'Fuel', value: 'No' },
        { label: 'Fuel Duration', value: 'N/A' },
        { label: 'Crafting Ingredient', value: 'No' },
      ] },
    ],
  },
  {
    slug: 'sand',
    title: 'Sand',
    kind: 'item',
    active: 'Blocks',
    accent: '#c9b27c',
    summary:
      'Sand covers beaches and deserts, and it is the raw material for glass.',
    body: [
      'Sand is affected by gravity, so it falls if nothing supports it. Smelting sand in a furnace produces glass.',
    ],
    infobox: [
      { heading: 'General', rows: [
        { label: 'Type', value: 'Block' },
        { label: 'Rarity', value: 'Common' },
        { label: 'Renewable', value: 'Yes' },
        { label: 'Stack Size', value: '64' },
      ] },
      { heading: 'Block Properties', rows: [
        { label: 'Hardness', value: '0.5' },
        { label: 'Blast Resistance', value: '0.5' },
        { label: 'Tool', value: 'Shovel' },
        { label: 'Flammable', value: 'No' },
        { label: 'Transparent', value: 'No' },
      ] },
      { heading: 'Usage', rows: [
        { label: 'Fuel', value: 'No' },
        { label: 'Fuel Duration', value: 'N/A' },
        { label: 'Crafting Ingredient', value: 'No' },
      ] },
    ],
  },
  {
    slug: 'glass',
    title: 'Glass',
    kind: 'item',
    active: 'Blocks',
    accent: '#8fb8c8',
    summary:
      'Glass is a transparent block made by smelting sand, and it lets light through while stopping movement.',
    body: [
      'Glass is useful for windows and greenhouses, and glass panes are crafted from it.',
    ],
    infobox: [
      { heading: 'General', rows: [
        { label: 'Type', value: 'Block' },
        { label: 'Rarity', value: 'Common' },
        { label: 'Renewable', value: 'Yes' },
        { label: 'Stack Size', value: '64' },
      ] },
      { heading: 'Block Properties', rows: [
        { label: 'Hardness', value: '0.3' },
        { label: 'Blast Resistance', value: '0.3' },
        { label: 'Tool', value: 'None' },
        { label: 'Flammable', value: 'No' },
        { label: 'Transparent', value: 'Yes' },
      ] },
      { heading: 'Usage', rows: [
        { label: 'Fuel', value: 'No' },
        { label: 'Fuel Duration', value: 'N/A' },
        { label: 'Crafting Ingredient', value: 'Yes' },
      ] },
    ],
  },
  {
    slug: 'blocks',
    title: 'Blocks',
    kind: 'category',
    layout: 'browse',
    active: 'Blocks',
    accent: '#7a9454',
    summary:
      'Blocks are the building materials of Minecraft. They can be placed, broken, and used for a variety of purposes, from construction to decoration.',
    body: [],
    infobox: [],
    total: 452,
    tabs: [
      { key: 'all', label: 'All Blocks', count: 452 },
      { key: 'natural', label: 'Natural', count: 87 },
      { key: 'building', label: 'Building', count: 120 },
      { key: 'functional', label: 'Functional', count: 98 },
      { key: 'decoration', label: 'Decoration', count: 147 },
    ],
    featured: [
      { name: 'Stone', slug: 'stone', group: 'natural', rarity: 'Common', image: '' },
      { name: 'Oak Planks', slug: 'oak-planks', group: 'building', rarity: 'Common', image: '' },
      { name: 'Cobblestone', slug: 'cobblestone', group: 'building', rarity: 'Common', image: '' },
      { name: 'Dirt', slug: 'dirt', group: 'natural', rarity: 'Common', image: '' },
      { name: 'Sand', slug: 'sand', group: 'natural', rarity: 'Common', image: '' },
      { name: 'Glass', slug: 'glass', group: 'decoration', rarity: 'Common', image: '' },
    ],
    subcategories: [
      { name: 'Natural Blocks', href: '/category/blocks?filter=natural' },
      { name: 'Building Blocks', href: '/category/blocks?filter=building' },
      { name: 'Ore Blocks', href: '#' },
      { name: 'Wooden Blocks', href: '#' },
      { name: 'Wool Blocks', href: '#' },
      { name: 'Decorative Blocks', href: '/category/blocks?filter=decoration' },
    ],
    related: [
      { label: 'Items', href: '#' },
      { label: 'Tools', href: '#' },
      { label: 'Weapons', href: '#' },
    ],
    see_also: [
      { label: 'Grass Block', href: '/article/grass-block' },
      { label: 'Stone', href: '/article/stone' },
      { label: 'Dirt', href: '/article/dirt' },
    ],
  },
];

module.exports = { ARTICLES };

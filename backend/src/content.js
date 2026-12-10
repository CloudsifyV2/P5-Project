// Page content for the home page.
//
// This is hard-coded for now. When a database is added, these become rows
// loaded per request, and the templates stay the same.

/** Shorthand for a plain (non-strong) sidebar link. */
const link = (label, href) => ({ label, href, strong: false });

// Sidebar navigation. `label` is a small uppercase heading (null for the
// first group); `divider` draws a line above the section.
const NAV = [
  {
    label: null,
    divider: false,
    links: [
      link('Overview', '/'),
      link('Recent changes', '#'),
      link('Random article', '#'),
    ],
  },
  {
    label: 'THE GAME',
    divider: false,
    links: [
      { label: 'Getting started', href: '#', strong: true },
      link('Blocks', '#'),
      link('Items', '#'),
      link('Mobs', '#'),
      link('Biomes', '#'),
      link('Crafting', '#'),
      link('Redstone', '#'),
      link('Enchanting', '#'),
    ],
  },
  {
    label: 'COMMUNITY',
    divider: true,
    links: [
      link('Community portal', '#'),
      link('Help & editing', '#'),
      link('Discussion', '#'),
    ],
  },
];

const CATEGORIES = [
  { name: 'Blocks', summary: 'Build your world', accent: '#7a9454', href: '#' },
  { name: 'Items', summary: 'Tools for the journey', accent: '#ac8c4f', href: '#' },
  { name: 'Mobs', summary: 'Meet the inhabitants', accent: '#718a75', href: '#' },
  { name: 'Biomes', summary: 'A world of variety', accent: '#6e946a', href: '#' },
  { name: 'Crafting', summary: 'Make something new', accent: '#ad7b50', href: '#' },
  { name: 'Mechanics', summary: 'Learn how it works', accent: '#797d94', href: '#' },
];

const GUIDES = [
  {
    eyebrow: 'GETTING STARTED',
    title: 'Survive your first night',
    lines: ['Gather resources, build a shelter, and', 'make it through to sunrise.'],
    image: '/assets/first-night.jpg',
    image_alt: 'A lit wooden house in a forest at night',
    href: '#',
  },
  {
    eyebrow: 'EXPLORATION',
    title: 'Dig a little deeper',
    lines: ['Find precious ores and navigate the', 'mysterious world beneath your feet.'],
    image: '/assets/dig-deeper.jpg',
    image_alt: 'A glowing underground cave with water',
    href: '#',
  },
  {
    eyebrow: 'NEXT LEVEL',
    title: 'Into the Nether',
    lines: ['Prepare for a fiery dimension of', 'rare resources and new challenges.'],
    image: '/assets/nether.jpg',
    image_alt: 'A Nether portal beside a lava lake',
    href: '#',
  },
];

const SPOTLIGHT = {
  eyebrow: 'BIOME SPOTLIGHT',
  title: 'Take the scenic route.',
  lines: [
    'Discover the cherry grove: pink canopies, peaceful hills,',
    'and a whole new palette for your next build.',
  ],
  image: '/assets/cherry-grove.jpg',
  image_alt: 'Pink cherry grove trees across rolling hills',
  link_label: 'Explore biome',
  href: '#',
};

const QUICK_LINKS = [
  { title: 'Crafting recipes', summary: 'Find the recipe for your next idea.', href: '#' },
  { title: 'Brewing & potions', summary: 'A little magic goes a long way.', href: '#' },
  { title: 'Enchanting', summary: 'Give your gear an extra edge.', href: '#' },
  { title: 'Version history', summary: 'See how the world has changed.', href: '#' },
];

// What the search box looks through until there is a real article database.
const SEARCH_INDEX = [
  { title: 'Blocks', kind: 'Category', summary: 'Build your world', href: '#' },
  { title: 'Items', kind: 'Category', summary: 'Tools for the journey', href: '#' },
  { title: 'Mobs', kind: 'Category', summary: 'Meet the inhabitants', href: '#' },
  { title: 'Biomes', kind: 'Category', summary: 'A world of variety', href: '#' },
  { title: 'Crafting', kind: 'Category', summary: 'Make something new', href: '#' },
  { title: 'Mechanics', kind: 'Category', summary: 'Learn how it works', href: '#' },
  { title: 'Redstone', kind: 'Category', summary: 'Circuits, contraptions and automation', href: '#' },
  { title: 'Enchanting', kind: 'Guide', summary: 'Give your gear an extra edge.', href: '#' },
  { title: 'Survive your first night', kind: 'Guide', summary: 'Gather resources, build a shelter, and make it through to sunrise.', href: '#' },
  { title: 'Dig a little deeper', kind: 'Guide', summary: 'Find precious ores and navigate the world beneath your feet.', href: '#' },
  { title: 'Into the Nether', kind: 'Guide', summary: 'Prepare for a fiery dimension of rare resources and new challenges.', href: '#' },
  { title: 'Cherry grove', kind: 'Biome', summary: 'Pink canopies, peaceful hills and a new palette for your builds.', href: '#' },
  { title: 'Crafting recipes', kind: 'Reference', summary: 'Find the recipe for your next idea.', href: '#' },
  { title: 'Brewing & potions', kind: 'Reference', summary: 'A little magic goes a long way.', href: '#' },
  { title: 'Version history', kind: 'Reference', summary: 'See how the world has changed.', href: '#' },
];

module.exports = { NAV, CATEGORIES, GUIDES, SPOTLIGHT, QUICK_LINKS, SEARCH_INDEX };

// Page content for the home page.
//
// This is hard-coded for now. TODO: Change this and get it from the Mongo.

/** Shorthand for a plain (non-strong) sidebar link. */
const link = (label, href) => ({ label, href, strong: false });

// Sidebar navigation.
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
      link('Blocks', '/category/blocks'),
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
  { name: 'Blocks', summary: 'Build your world', accent: '#7a9454', href: '/category/blocks' },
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

// Article content now lives in the `articles` collection in MongoDB (seeded
// from src/articles.data.js); the search box queries that collection directly.

module.exports = { NAV, CATEGORIES, GUIDES, SPOTLIGHT, QUICK_LINKS };

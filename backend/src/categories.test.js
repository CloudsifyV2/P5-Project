// Run with: npm test

const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const nunjucks = require('nunjucks');

const { ARTICLES } = require('./articles.data');
const content = require('./content');
const { selectFilter, featuredFor } = require('./categories');

const blocks = ARTICLES.find((a) => a.slug === 'blocks');

test('the Blocks category uses the browse layout', () => {
  assert.equal(blocks.kind, 'category');
  assert.equal(blocks.layout, 'browse');
});

test('tab counts add up to the total', () => {
  const sum = blocks.tabs.filter((t) => t.key !== 'all').reduce((n, t) => n + t.count, 0);
  assert.equal(sum, blocks.total);
  assert.equal(blocks.tabs.find((t) => t.key === 'all').count, blocks.total);
});

test('every featured block has a group that matches a tab and an article', () => {
  const slugs = new Set(ARTICLES.map((a) => a.slug));
  for (const item of blocks.featured) {
    assert.ok(blocks.tabs.some((t) => t.key === item.group), `${item.name}: unknown group`);
    assert.ok(slugs.has(item.slug), `${item.name}: no article for ${item.slug}`);
  }
});

test('selectFilter keeps offered filters and falls back to all', () => {
  assert.equal(selectFilter(blocks, 'natural'), 'natural');
  assert.equal(selectFilter(blocks, 'bogus'), 'all');
  assert.equal(selectFilter(blocks, undefined), 'all');
  assert.equal(selectFilter(blocks, ''), 'all');
});

test('featuredFor limits the list to the selected group', () => {
  assert.equal(featuredFor(blocks, 'all').length, blocks.featured.length);
  const natural = featuredFor(blocks, 'natural').map((i) => i.name);
  assert.deepEqual(natural, ['Stone', 'Dirt', 'Sand']);
});

test('the Blocks page renders the browse layout with the chosen filter', () => {
  const env = nunjucks.configure(path.join(__dirname, '..', 'templates'), { autoescape: true });
  const render = (filter) => {
    const active = selectFilter(blocks, filter);
    return env.render('category.html', {
      user: null,
      active: blocks.active,
      nav: content.NAV,
      category: blocks,
      active_filter: active,
      featured: featuredFor(blocks, active),
    });
  };

  const all = render('');
  for (const name of ['Stone', 'Oak Planks', 'Cobblestone', 'Dirt', 'Sand', 'Glass']) {
    assert.ok(all.includes(`>${name}</span>`), `missing ${name}`);
  }
  assert.ok(all.includes('All Blocks (452)'));
  assert.ok(all.includes('Browse by Subcategory'));
  assert.ok(all.includes('href="/article/stone"'));

  const natural = render('natural');
  assert.ok(natural.includes('>Dirt</span>'));
  assert.ok(!natural.includes('>Oak Planks</span>'));
  assert.ok(natural.includes('class="cat-tab is-active"'));
});

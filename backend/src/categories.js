// Helpers for the browse layout of a category (filter tabs + featured items).

const ALL = 'all';

/**
 * Returns the requested filter if the category offers it, otherwise "all".
 * Unknown or missing values never reach the template.
 */
function selectFilter(category, requested) {
  const keys = (category.tabs || []).map((tab) => tab.key);
  return keys.includes(requested) ? requested : ALL;
}

/** The featured items to show for a selected filter. */
function featuredFor(category, activeFilter) {
  const items = category.featured || [];
  return activeFilter === ALL ? items : items.filter((item) => item.group === activeFilter);
}

module.exports = { ALL, selectFilter, featuredFor };

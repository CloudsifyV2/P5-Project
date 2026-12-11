//! Page content for the home page.
//!
//! This is hard-coded for now. When a database is added, these become rows
//! loaded per request, and the templates stay the same.

pub struct NavLink {
    pub label: &'static str,
    pub href: &'static str,
    /// Shown in semibold (e.g. "Getting started").
    pub strong: bool,
}

pub struct NavSection {
    /// Small uppercase heading; `None` for the first group.
    pub label: Option<&'static str>,
    /// Draw a divider line above this section.
    pub divider: bool,
    pub links: &'static [NavLink],
}

pub struct Category {
    pub name: &'static str,
    pub summary: &'static str,
    pub accent: &'static str,
    pub href: &'static str,
}

pub struct Guide {
    pub eyebrow: &'static str,
    pub title: &'static str,
    /// Each entry is one line, as laid out in the design.
    pub lines: &'static [&'static str],
    pub image: &'static str,
    pub image_alt: &'static str,
    pub href: &'static str,
}

pub struct Spotlight {
    pub eyebrow: &'static str,
    pub title: &'static str,
    pub lines: &'static [&'static str],
    pub image: &'static str,
    pub image_alt: &'static str,
    pub link_label: &'static str,
    pub href: &'static str,
}

pub struct QuickLink {
    pub title: &'static str,
    pub summary: &'static str,
    pub href: &'static str,
}

pub struct SearchEntry {
    pub title: &'static str,
    pub kind: &'static str,
    pub summary: &'static str,
    pub href: &'static str,
}

const fn link(label: &'static str, href: &'static str) -> NavLink {
    NavLink { label, href, strong: false }
}

pub static NAV: &[NavSection] = &[
    NavSection {
        label: None,
        divider: false,
        links: &[
            link("Overview", "/"),
            link("Recent changes", "#"),
            link("Random article", "#"),
        ],
    },
    NavSection {
        label: Some("THE GAME"),
        divider: false,
        links: &[
            NavLink { label: "Getting started", href: "#", strong: true },
            link("Blocks", "/categories/blocks"),
            link("Items", "#"),
            link("Mobs", "#"),
            link("Biomes", "#"),
            link("Crafting", "#"),
            link("Redstone", "#"),
            link("Enchanting", "#"),
        ],
    },
    NavSection {
        label: Some("COMMUNITY"),
        divider: true,
        links: &[
            link("Community portal", "#"),
            link("Help & editing", "#"),
            link("Discussion", "#"),
        ],
    },
];

pub static CATEGORIES: &[Category] = &[
    Category { name: "Blocks", summary: "Build your world", accent: "#7a9454", href: "/categories/blocks" },
    Category { name: "Items", summary: "Tools for the journey", accent: "#ac8c4f", href: "#" },
    Category { name: "Mobs", summary: "Meet the inhabitants", accent: "#718a75", href: "#" },
    Category { name: "Biomes", summary: "A world of variety", accent: "#6e946a", href: "#" },
    Category { name: "Crafting", summary: "Make something new", accent: "#ad7b50", href: "#" },
    Category { name: "Mechanics", summary: "Learn how it works", accent: "#797d94", href: "#" },
];

pub static GUIDES: &[Guide] = &[
    Guide {
        eyebrow: "GETTING STARTED",
        title: "Survive your first night",
        lines: &["Gather resources, build a shelter, and", "make it through to sunrise."],
        image: "/assets/first-night.jpg",
        image_alt: "A lit wooden house in a forest at night",
        href: "#",
    },
    Guide {
        eyebrow: "EXPLORATION",
        title: "Dig a little deeper",
        lines: &["Find precious ores and navigate the", "mysterious world beneath your feet."],
        image: "/assets/dig-deeper.jpg",
        image_alt: "A glowing underground cave with water",
        href: "#",
    },
    Guide {
        eyebrow: "NEXT LEVEL",
        title: "Into the Nether",
        lines: &["Prepare for a fiery dimension of", "rare resources and new challenges."],
        image: "/assets/nether.jpg",
        image_alt: "A Nether portal beside a lava lake",
        href: "#",
    },
];

pub static SPOTLIGHT: Spotlight = Spotlight {
    eyebrow: "BIOME SPOTLIGHT",
    title: "Take the scenic route.",
    lines: &[
        "Discover the cherry grove: pink canopies, peaceful hills,",
        "and a whole new palette for your next build.",
    ],
    image: "/assets/cherry-grove.jpg",
    image_alt: "Pink cherry grove trees across rolling hills",
    link_label: "Explore biome",
    href: "#",
};

pub static QUICK_LINKS: &[QuickLink] = &[
    QuickLink { title: "Crafting recipes", summary: "Find the recipe for your next idea.", href: "#" },
    QuickLink { title: "Brewing & potions", summary: "A little magic goes a long way.", href: "#" },
    QuickLink { title: "Enchanting", summary: "Give your gear an extra edge.", href: "#" },
    QuickLink { title: "Version history", summary: "See how the world has changed.", href: "#" },
];

/// What the search box looks through until there is a real article database.
pub static SEARCH_INDEX: &[SearchEntry] = &[
    SearchEntry { title: "Blocks", kind: "Category", summary: "Build your world", href: "/categories/blocks" },
    SearchEntry { title: "Items", kind: "Category", summary: "Tools for the journey", href: "#" },
    SearchEntry { title: "Mobs", kind: "Category", summary: "Meet the inhabitants", href: "#" },
    SearchEntry { title: "Biomes", kind: "Category", summary: "A world of variety", href: "#" },
    SearchEntry { title: "Crafting", kind: "Category", summary: "Make something new", href: "#" },
    SearchEntry { title: "Stone", kind: "Block", summary: "Natural block. Common.", href: "/categories/blocks?filter=natural" },
    SearchEntry { title: "Dirt", kind: "Block", summary: "Natural block. Common.", href: "/categories/blocks?filter=natural" },
    SearchEntry { title: "Sand", kind: "Block", summary: "Natural block. Common.", href: "/categories/blocks?filter=natural" },
    SearchEntry { title: "Oak Planks", kind: "Block", summary: "Building block. Common.", href: "/categories/blocks?filter=building" },
    SearchEntry { title: "Cobblestone", kind: "Block", summary: "Building block. Common.", href: "/categories/blocks?filter=building" },
    SearchEntry { title: "Glass", kind: "Block", summary: "Decoration block. Common.", href: "/categories/blocks?filter=decoration" },
    SearchEntry { title: "Mechanics", kind: "Category", summary: "Learn how it works", href: "#" },
    SearchEntry { title: "Redstone", kind: "Category", summary: "Circuits, contraptions and automation", href: "#" },
    SearchEntry { title: "Enchanting", kind: "Guide", summary: "Give your gear an extra edge.", href: "#" },
    SearchEntry { title: "Survive your first night", kind: "Guide", summary: "Gather resources, build a shelter, and make it through to sunrise.", href: "#" },
    SearchEntry { title: "Dig a little deeper", kind: "Guide", summary: "Find precious ores and navigate the world beneath your feet.", href: "#" },
    SearchEntry { title: "Into the Nether", kind: "Guide", summary: "Prepare for a fiery dimension of rare resources and new challenges.", href: "#" },
    SearchEntry { title: "Cherry grove", kind: "Biome", summary: "Pink canopies, peaceful hills and a new palette for your builds.", href: "#" },
    SearchEntry { title: "Crafting recipes", kind: "Reference", summary: "Find the recipe for your next idea.", href: "#" },
    SearchEntry { title: "Brewing & potions", kind: "Reference", summary: "A little magic goes a long way.", href: "#" },
    SearchEntry { title: "Version history", kind: "Reference", summary: "See how the world has changed.", href: "#" },
];

// ---------- Category pages ----------

/// One filter button above the featured list, e.g. "Natural (87)".
pub struct FilterTab {
    /// Value used in `?filter=`. `"all"` shows everything.
    pub key: &'static str,
    pub label: &'static str,
    pub count: u32,
}

/// A block shown in the Featured row.
pub struct BlockItem {
    pub name: &'static str,
    /// Matches a `FilterTab::key` other than `"all"`.
    pub group: &'static str,
    pub rarity: &'static str,
    /// Empty until the texture is added; the template shows a placeholder.
    pub image: &'static str,
}

/// A tile in "Browse by Subcategory".
pub struct Subcategory {
    pub name: &'static str,
    pub href: &'static str,
}

pub struct RelatedLink {
    pub label: &'static str,
    pub href: &'static str,
}

pub struct CategoryPage {
    /// Used in the URL: `/categories/{slug}`.
    pub slug: &'static str,
    pub name: &'static str,
    pub description: &'static str,
    pub total: u32,
    pub tabs: &'static [FilterTab],
    pub featured: &'static [BlockItem],
    pub subcategories: &'static [Subcategory],
    pub related: &'static [RelatedLink],
    pub see_also: &'static [RelatedLink],
}

/// Looks up a category page by its URL slug.
pub fn category_page(slug: &str) -> Option<&'static CategoryPage> {
    CATEGORY_PAGES.iter().find(|page| page.slug == slug)
}

pub static CATEGORY_PAGES: &[CategoryPage] = &[CategoryPage {
    slug: "blocks",
    name: "Blocks",
    description: "Blocks are the building materials of Minecraft. They can be placed, broken, and used for a variety of purposes, from construction to decoration.",
    total: 452,
    tabs: &[
        FilterTab { key: "all", label: "All Blocks", count: 452 },
        FilterTab { key: "natural", label: "Natural", count: 87 },
        FilterTab { key: "building", label: "Building", count: 120 },
        FilterTab { key: "functional", label: "Functional", count: 98 },
        FilterTab { key: "decoration", label: "Decoration", count: 147 },
    ],
    featured: &[
        BlockItem { name: "Stone", group: "natural", rarity: "Common", image: "" },
        BlockItem { name: "Oak Planks", group: "building", rarity: "Common", image: "" },
        BlockItem { name: "Cobblestone", group: "building", rarity: "Common", image: "" },
        BlockItem { name: "Dirt", group: "natural", rarity: "Common", image: "" },
        BlockItem { name: "Sand", group: "natural", rarity: "Common", image: "" },
        BlockItem { name: "Glass", group: "decoration", rarity: "Common", image: "" },
    ],
    subcategories: &[
        Subcategory { name: "Natural Blocks", href: "/categories/blocks?filter=natural" },
        Subcategory { name: "Building Blocks", href: "/categories/blocks?filter=building" },
        Subcategory { name: "Ore Blocks", href: "#" },
        Subcategory { name: "Wooden Blocks", href: "#" },
        Subcategory { name: "Wool Blocks", href: "#" },
        Subcategory { name: "Decorative Blocks", href: "/categories/blocks?filter=decoration" },
    ],
    related: &[
        RelatedLink { label: "Items", href: "#" },
        RelatedLink { label: "Tools", href: "#" },
        RelatedLink { label: "Weapons", href: "#" },
    ],
    see_also: &[
        RelatedLink { label: "Grass Block", href: "#" },
        RelatedLink { label: "Stone", href: "#" },
        RelatedLink { label: "Dirt", href: "#" },
    ],
}];

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn blocks_page_is_found_by_slug() {
        let page = category_page("blocks").expect("blocks page exists");
        assert_eq!(page.name, "Blocks");
        assert!(category_page("nope").is_none());
    }

    #[test]
    fn filter_counts_add_up_to_total() {
        let page = category_page("blocks").unwrap();
        let sum: u32 = page.tabs.iter().filter(|t| t.key != "all").map(|t| t.count).sum();
        assert_eq!(sum, page.total);
        let all = page.tabs.iter().find(|t| t.key == "all").unwrap();
        assert_eq!(all.count, page.total);
    }

    #[test]
    fn search_finds_featured_blocks() {
        let hits: Vec<_> = SEARCH_INDEX.iter().filter(|e| e.title == "Stone").collect();
        assert_eq!(hits.len(), 1);
        assert_eq!(hits[0].href, "/categories/blocks?filter=natural");
    }

    #[test]
    fn featured_groups_match_a_tab() {
        let page = category_page("blocks").unwrap();
        for block in page.featured {
            assert!(
                page.tabs.iter().any(|t| t.key == block.group),
                "{} has unknown group {}",
                block.name,
                block.group
            );
        }
    }
}

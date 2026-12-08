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
            link("Blocks", "#"),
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
    Category { name: "Blocks", summary: "Build your world", accent: "#7a9454", href: "#" },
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
    SearchEntry { title: "Blocks", kind: "Category", summary: "Build your world", href: "#" },
    SearchEntry { title: "Items", kind: "Category", summary: "Tools for the journey", href: "#" },
    SearchEntry { title: "Mobs", kind: "Category", summary: "Meet the inhabitants", href: "#" },
    SearchEntry { title: "Biomes", kind: "Category", summary: "A world of variety", href: "#" },
    SearchEntry { title: "Crafting", kind: "Category", summary: "Make something new", href: "#" },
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

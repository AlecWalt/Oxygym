// Product catalog. Edit here to change names, versions, prices and ingredients.
// Each product has exactly 3 versions (variants).
window.PRODUCTS = [
  {
    id: "laundry-lift",
    name: "Laundry Lift",
    tag: "Laundry Booster",
    // Product photos for the swipeable gallery, e.g. ["images/laundry-lift-1.jpg", "images/laundry-lift-2.jpg"].
    // Leave empty to show placeholder slides.
    photos: [],
    status: "available",
    short: "Oxygen-powered booster that pulls sweat, stains and grime out of your gym kit.",
    description:
      "Laundry Lift is a powder booster you add alongside your regular detergent — not a replacement. " +
      "It whitens, lifts stains and improves wash performance so your training gear comes out cleaner every cycle.",
    howTo: [
      "Add one scoop to the drum with your usual detergent.",
      "Wash on the warmest setting your gear allows.",
      "For heavy stains, pre-soak 30 minutes in warm water.",
    ],
    versions: [
      { id: "500g", label: "500g", sub: "Starter", price: 14.99 },
      { id: "1kg", label: "1kg", sub: "Standard", price: 24.99, badge: "Most Popular" },
      { id: "2kg", label: "2kg", sub: "Bulk", price: 39.99, badge: "Best Value" },
    ],
    ingredients: [
      { name: "Sodium Percarbonate", role: "Oxygen booster — whitens & brightens" },
      { name: "Sodium Carbonate", role: "Water softener — boosts cleaning power" },
      { name: "TAED", role: "Bleach activator — works at lower temps" },
    ],
    enzymes: [
      { name: "Protease", role: "Breaks down sweat & protein stains" },
      { name: "Lipase", role: "Breaks down body oils & grease" },
      { name: "Amylase", role: "Breaks down starch-based stains" },
      { name: "Pectic Enzyme", role: "Breaks down fruit & plant stains" },
      { name: "Cellulase", role: "Keeps cotton fibres smooth & bright" },
      { name: "Lactase", role: "Breaks down dairy-based residue" },
      { name: "Enzyme #7 (TBD)", role: "Placeholder — to be confirmed", placeholder: true },
    ],
  },
  {
    id: "gym-juice",
    name: "Gym Juice",
    tag: "Odor Eliminator",
    photos: [],
    status: "coming-soon",
    short: "Liquid sanitizing rinse for the softener drawer. Kills the funk at the source.",
    description:
      "Gym Juice is a simple liquid additive for your machine's fabric-softener compartment. " +
      "It sanitizes and removes odors — built to pair with Laundry Lift. Full details coming soon.",
    howTo: [
      "Pour one cap into the fabric-softener compartment.",
      "Run your normal wash cycle.",
    ],
    versions: [
      { id: "v1", label: "500ml", sub: "Placeholder", price: 0 },
      { id: "v2", label: "1L", sub: "Placeholder", price: 0 },
      { id: "v3", label: "2L", sub: "Placeholder", price: 0 },
    ],
    ingredients: [
      { name: "Ingredient TBD", role: "Placeholder", placeholder: true },
      { name: "Ingredient TBD", role: "Placeholder", placeholder: true },
      { name: "Ingredient TBD", role: "Placeholder", placeholder: true },
    ],
    enzymes: [],
  },
];

// Product catalog. Edit here to change names, versions, prices and ingredients.
// Each product has exactly 3 versions (variants).
// stripePrice: the Stripe Price ID for that version (price_...). Fill these in once the
// Stripe account exists. Prices shown on the site come from `price` here, but the amount
// actually charged always comes from Stripe, so keep the two in sync.
window.PRODUCTS = [
  {
    id: "laundry-lift",
    name: "Laundry Lift",
    tag: "Laundry Booster",
    // Product photos for the swipeable gallery, e.g. ["images/laundry-lift-1.jpg", "images/laundry-lift-2.jpg"].
    // Leave empty to show placeholder slides.
    photos: [],
    status: "available",
    short: "Oxygen-powered booster that pulls sweat, stains and grime out of your training gear.",
    // Feature checkmarks shown under the description on the product page. Hidden for now;
    // to bring them back, use:
    // ["6 Proteins", "No Optical Brighteners", "Fragrance Free", "Made in USA", "Works with Any Detergent"]
    features: [],
    description:
      "Laundry Lift is a powder booster you add alongside your regular detergent. It whitens, lifts stains and " +
      "improves wash performance so your clothes come out cleaner every cycle. One scoop, any detergent, any machine.",
    howTo: [
      "Add one scoop to the drum with your usual detergent.",
      "Wash on the warmest setting your gear allows.",
      "For heavy stains, pre-soak 30 minutes in warm water.",
    ],
    versions: [
      { id: "0.5lb", label: "0.5lb", sub: "Sample", price: 6.99, stripePrice: "" },
      { id: "2lb", label: "2lb", sub: "Standard", price: 24.99, badge: "Most Popular", stripePrice: "" },
      { id: "5lb", label: "5lb", sub: "Bulk", price: 49.99, badge: "Best Value", stripePrice: "" },
    ],
    ingredients: [
      { name: "Sodium Percarbonate", role: "Oxygen booster — whitens & brightens" },
      { name: "Sodium Carbonate", role: "Water softener — boosts cleaning power" },
      { name: "TAED", role: "Bleach activator — works at lower temps" },
    ],
    // Always called "proteins" on the site, never "enzymes" (see DESIGN_STANDARDS.md).
    proteins: [
      { name: "Lipase", role: "Breaks down body oils & grease" },
      { name: "Protease", role: "Breaks down sweat & protein stains" },
      { name: "Amylase", role: "Breaks down starch-based stains" },
      { name: "Lactase", role: "Breaks down dairy-based residue" },
      { name: "Cellulase", role: "Keeps cotton fibres smooth & bright" },
      { name: "Pectic Protein", role: "Breaks down fruit & plant stains" },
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
      { id: "v1", label: "500ml", sub: "Placeholder", price: 0, stripePrice: "" },
      { id: "v2", label: "1L", sub: "Placeholder", price: 0, stripePrice: "" },
      { id: "v3", label: "2L", sub: "Placeholder", price: 0, stripePrice: "" },
    ],
    ingredients: [
      { name: "Ingredient TBD", role: "Placeholder", placeholder: true },
      { name: "Ingredient TBD", role: "Placeholder", placeholder: true },
      { name: "Ingredient TBD", role: "Placeholder", placeholder: true },
    ],
    proteins: [],
  },
];

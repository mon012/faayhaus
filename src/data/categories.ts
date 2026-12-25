// Category copy, kept in one place because /products/ and
// /product-category/[slug]/ both render it.
//
// The category pages previously carried a single templated sentence over a grid
// of the same products listed on /products/ — two URLs, near-identical content,
// competing for the same terms. Each now leads with its own primary keyword and
// enough unique prose to stand as the page for that term:
//
//   kitchenware  → "wooden kitchen utensils" 5,400/mo, "teak kitchen utensils" 1,900/mo
//   tableware    → "wooden serving spoon" 390/mo, "chinese soup spoon" 2,400/mo
//   bathing      → "back scrubber for shower" 5,400/mo, "loofah sponge" 22,200/mo
//
// (US monthly volume, DataForSEO Google Ads, August 2026.)

export const categoryOrder = ['kitchenware', 'tableware', 'bathing'];

export type CategoryCopy = {
  title: string;
  description: string;
  tagline: string;
  intro: string[];
};

export const categoryCopy: Record<string, CategoryCopy> = {
  kitchenware: {
    title: 'Teak & Wooden Kitchen Utensils — Handmade',
    description:
      'Hand-carved teak kitchen utensils: spatulas, cooking spoons, ladles, turners and spurtles. Gentle on nonstick, finished with coconut oil, made in Thailand.',
    tagline: 'The tools that live by the stove.',
    intro: [
      'These are the wooden kitchen utensils that stay out on the counter: spatulas for cast iron, stir paddles for stockpots, ladles for soup, a spurtle for porridge. They are carved by hand in Thailand from solid teak, so there is no glued joint to come apart.',
      'Teak is dense and naturally oily, which is why it has been used on boat decks for centuries. It takes on less water than softer woods, so it is slower to swell and crack after months of washing up. It is also gentle on nonstick and enameled pans.',
      'The finish is coconut oil. No lacquer and no stain. Color and grain vary from tool to tool because the wood varies. Wash by hand, dry it standing up, and rub in a little oil when the surface looks dry. The guides below cover the rest.',
    ],
  },
  tableware: {
    title: 'Teak Wooden Tableware — Soup Spoons & Servers',
    description:
      'Teak tableware: Chinese soup spoons, round wooden soup spoons, large serving spoons and butter spreaders. Warm in the hand, carved in Thailand.',
    tagline: 'Pieces that make sitting down to eat feel like an occasion.',
    intro: [
      'A teak spoon feels different from a metal one. It stays comfortable to hold in a hot bowl, it is quiet against the dish, and it leaves no metallic taste.',
      'The range covers what people reach for at the table: Chinese-style soup spoons with a flat base that sits still in the bowl, round soup spoons for broth, large serving spoons for shared plates, and butter spreaders for bread and soft cheese.',
      'It is the same teak and the same coconut oil finish as our kitchen tools, so these are made for every day. Wash them by hand, dry them right away, and don’t leave them to soak.',
    ],
  },
  bathing: {
    title: 'Back Scrubbers & Natural Loofah Sponges',
    description:
      'A long handle back scrubber that reaches the middle of your back, plus natural loofah sponges and refill pads. Teak and loofah, made in Thailand.',
    tagline: 'Loofah and teak for the two minutes you take for yourself.',
    intro: [
      'Most back scrubbers miss the same place: the strip between the shoulder blades. Ours puts natural loofah on a 17-inch teak handle, so you can reach it without twisting.',
      'Loofah is a plant. It is the dried fiber of a gourd, firm when dry and softer once it has soaked in warm water. Rinse it and hang it up, and it dries between showers. When a pad wears out you replace the pad and keep the handle.',
      'If you find a stiff brush too harsh, start with the gentle sponges. Two or three times a week is enough for most skin. The guides below cover how to choose one and how to keep it clean.',
    ],
  },
};

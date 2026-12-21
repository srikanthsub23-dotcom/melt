/**
 * Everything a new client would change lives here: name, colours, menu,
 * prices, hours, address. After changing the hero word run `npm run letters`.
 */
export const shop = {
  name: 'Melt',
  // The hero word, on one line for wide screens and stacked for phones.
  heroWide: ['MELT'],
  heroTall: ['ME', 'LT'],
  title: 'Melt, sundaes built to order on Thaw Street',
  description: 'A dessert parlour that tells you how long you have. Build a sundae, see its price and its melt time, and eat it before it goes.',
  url: 'https://melt-parlour.vercel.app',
  heroLine: 'Sundaes built to order, and a menu that tells you how long you’ve got.',

  colours: {
    strawberry: '#FF9EBB',
    pistachio: '#BFE3A1',
    lilac: '#CDB8FF',
    butter: '#FFE27A',
    cocoa: '#3A1F1A',
    milk: '#FFFDFB',
  },

  /** Leave empty for the demo message, or paste an ordering link to go live. */
  orderUrl: '',

  builder: {
    heading: 'Build one. Then hurry.',
    maxScoops: 3,
    /** `melt` is minutes added to (or taken off) the clock. */
    bases: [
      { id: 'wafer', name: 'Waffle bowl', as: 'a waffle bowl', price: 1.6, melt: 2 },
      { id: 'coupe', name: 'Glass, raspberry base', as: 'a glass over raspberry', price: 1.9, melt: 3 },
      { id: 'tub', name: 'Cold ceramic pot', as: 'a cold pot', price: 1.2, melt: 5 },
    ],
    scoops: [
      { id: 'strawberry', name: 'Strawberry', price: 2.4, melt: 2 },
      { id: 'pistachio', name: 'Pistachio', price: 2.8, melt: 3 },
      { id: 'clotted', name: 'Clotted cream', price: 2.4, melt: 2 },
      { id: 'chocolate', name: 'Dark chocolate', price: 2.6, melt: 3 },
      { id: 'blackcurrant', name: 'Blackcurrant', price: 2.4, melt: 2 },
      { id: 'custard', name: 'Egg custard', price: 2.4, melt: 2 },
    ],
    sauces: [
      { id: 'fudge', name: 'Hot fudge', price: 1.1, melt: -2 },
      { id: 'raspberry', name: 'Sharp raspberry', price: 0.9, melt: 0 },
      { id: 'caramel', name: 'Warm caramel', price: 1.1, melt: -1 },
      { id: 'condensed', name: 'Condensed milk', price: 0.9, melt: 0 },
    ],
    toppings: [
      { id: 'sprinkles', name: 'Sprinkles', price: 0.6, melt: 0, spread: true },
      { id: 'pistachio', name: 'Crushed pistachio', price: 1.2, melt: 0, spread: true },
      { id: 'honeycomb', name: 'Honeycomb', price: 1, melt: 0, spread: true },
      { id: 'cherry', name: 'One cherry', price: 0.5, melt: 0, spread: false },
      { id: 'curl', name: 'Wafer curls', price: 0.8, melt: 0, spread: false, tucked: true },
    ],
  },

  menu: {
    heading: 'The menu, in melting order',
    intro: 'Timed on our counter at 20°C. Fast eaters start at the top.',
    allergens: 'Allergen cards for every dish are at the till. Ask before you order if you need one.',
    /** `melts` is minutes; null means it never does. Keep it sorted. `photo` makes it a large item once that picture exists. */
    items: [
      { name: 'Drowned', melts: 2, price: 5.4, text: 'Clotted cream ice cream under a double espresso. The espresso wins.' },
      { name: 'Sticky Toffee', melts: 3, price: 8.2, text: 'Date sponge straight from the oven, hot toffee, one cold scoop on top.' },
      { name: 'Bramble Ripple', melts: 4, price: 4.6, text: 'Blackberry run through sweet cream, in a wafer cone. Turn it as you go.', photo: 'menu-ripple', alt: 'A hand holding a wafer cone of blackberry ripple ice cream, a drip running down its left side' },
      { name: 'Rhubarb and Custard', melts: 5, price: 7.8, text: 'Egg custard ice cream, sharp pink rhubarb, broken shortcrust.' },
      { name: 'Two Storey', melts: 6, price: 5.8, text: 'Clotted cream on clotted cream. Hold it upright.', photo: 'menu-cone', alt: 'A hand holding a wafer cone with two scoops of clotted cream ice cream' },
      { name: 'Long Spoon', melts: 8, price: 9.2, text: 'Raspberry, peach, vanilla, honeycomb, in a glass tall enough to need the spoon.', photo: 'menu-glass', alt: 'A tall glass layered with raspberry, peach and vanilla ice cream, a long spoon standing in it' },
      { name: 'Cold Slab', melts: 10, price: 7.4, text: 'Brownie frozen right through, sliced thick, with malted milk ice cream.' },
      { name: 'The Pot', melts: 11, price: 6.4, text: 'Two scoops of dark chocolate, pressed into a pot straight out of the freezer.', photo: 'menu-pot', alt: 'A ribbed ceramic pot of dark chocolate ice cream, melted over the rim' },
      { name: 'Tablet', melts: null, price: 2.8, text: 'Butter, sugar, condensed milk. Scottish, and safe in a coat pocket.' },
    ],
  },

  story: {
    heading: 'Our freezer is too warm on purpose.',
    text: [
      'Most ice cream is kept at −18°C and served hard. We hold ours at −12°C, where it folds instead of cracks. You taste more of it too, because cold numbs your tongue.',
      'The catch is that it starts to go the moment it leaves the tub. So we time everything, print the minutes on the menu, and put a spoon on your table before you sit down.',
    ],
    photo: 'story',
    alt: 'A hand holding a wafer cone, melted ice cream running down over the rim',
  },

  visit: {
    heading: 'Eleven stools on Thaw Street',
    street: '9 Thaw Street',
    town: 'Norbeck NB1 0ZZ',
    note: 'Norbeck isn’t on any map. This one is drawn from imagination.',
    phone: '01632 960 114',
    collection: 'Collections leave in a frozen pot with the lid on, which buys you about ten minutes more.',
    timezone: 'Europe/London',
    /** 0 is Sunday. 24-hour times. null is closed. */
    hours: [
      { days: [1], label: 'Monday', open: null },
      { days: [2, 3, 4], label: 'Tuesday to Thursday', open: ['13:00', '21:30'] },
      { days: [5, 6], label: 'Friday and Saturday', open: ['12:00', '23:00'] },
      { days: [0], label: 'Sunday', open: ['12:00', '20:00'] },
    ],
  },

  credit: 'Concept site by Srikanth',
} as const

export type Choice = { id: string; name: string; price: number; melt: number; as?: string; spread?: boolean; tucked?: boolean }
export const gbp = (n: number) => `£${n.toFixed(2)}`

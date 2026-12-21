# Plan

## The idea

A shop called Melt should care about one thing other dessert shops never mention: how long you have. **Everything is given a melt time.** The menu is ordered by it, fastest first. The builder counts it alongside the price. The shop story explains it. It is a menu device no other shop could borrow without being about melting.

The one loud moment is the hero, where the word itself is full of a cone melting. Everything after it stays calm.

## Palette, one block each

| Section | Ground | Why |
|---|---|---|
| Hero | butter #FFE27A | the film in the letters sits on strawberry, so the page round it can't be pink |
| Builder | pistachio #BFE3A1 | the one pastel that no sauce, scoop or biscuit gets lost on |
| Menu | milk #FFFDFB | a list has to be easy to read, so the photos bring the colour |
| Story | lilac #CDB8FF | the photo's own background, so picture and page are one surface |
| Visit | strawberry #FF9EBB | |
| Footer | cocoa #3A1F1A | |

Text is cocoa throughout. It passes AA on every ground.

## Type

- Bagel Fat One: display only, always sentence case, tight leading (0.9). Never below 22px.
- Figtree variable: 400 for text, 600 for labels and prices. Prices use tabular figures.
- Scale (mobile / desktop): 15/16 small, 17/19 body, 24/30 item, 52/104 section head, 64/160 featured dish name. Wide gaps between steps on purpose.

## Layout

Four columns on mobile, twelve on desktop, 20px / 48px margins, text left-aligned.

```
MOBILE 390                 DESKTOP 1440
+-----------+              +---------------------------+
| ME        |  2x2, fills  |  M  E  L  T   full width  |
| LT        |  the phone   |  one line        [button] |
| one line  |              +---------------------------+
| [button]  |              |        footage            |
+-----------+              +~~~~~drips~~~~~~~~~~~~~~~~~+
|  footage  |              | sundae 6 col | choices 6  |
+~~~drips~~~+              | price + time | undo reset |
| sundae    |              +~~~~~drips~~~~~~~~~~~~~~~~~+
| choices   |              | dish 1 huge photo 8 col   |
| order     |              |      dish 2, offset 5 col |
+~~~drips~~~+              | dish 3 6 col | price list |
| dish      |              +---------------------------+
| dish      |              | story: photo bleeds, text |
| list      |              +~~~~~drips~~~~~~~~~~~~~~~~~+
+-----------+              | hours | address | map     |
                           +---------------------------+
```

## Drips: exactly three

1. Footage into builder. The film itself hangs below the screen edge and is cut into drips there, so the melt runs over.
2. Builder into menu, pistachio.
3. Story into visit, lilac.

Each path is drawn separately. They lengthen a little with scroll, because a drip that doesn't move is a border.

## Motion list

| What | Trigger | Feel |
|---|---|---|
| Letters zoom until footage fills the screen | scroll, scrubbed | exponential scale, so speed looks constant |
| Drips lengthen | scroll, scrubbed | top edge fixed |
| Layer drops | tap | falls, squashes 12%, settles |
| A new bowl rises and catches the scoops | tap | scoops hop, bowl arrives, pile settles |
| Layers below compress as a new one lands | tap | small, 60ms later |
| Price and melt time roll | tap | digits change in place |
| Undo lifts the last layer off | tap | reverse of the drop, faster |

No section entrances. No fade-ups. With reduced motion, the hero is still, the video is a still image, and layers simply appear.

## Images

- Footage: Pexels 8093893, a real cone melting, its ground recoloured to strawberry. (First choice was 5659614, gelato being scooped. Both reviewers said it looked soft and like raw meat, and they were right.)
- Photos: one photographer's flat-ground series (DS stories on Pexels), regraded so each ground is a brand colour.
- Sundae scoops: one real scoop, cut out and tinted. Bowls, sauces and toppings: no free library has matching cut-outs, so I render them in Blender with one light, and IMAGE_PROMPTS.md covers replacing any of them by filename.

## Critique of the first draft, and what changed

- *First idea: flavour cards with a colour each.* That is every ice cream site. Replaced by a list ordered by melt time.
- *First headline: "Life's better melted".* Would fit a cheese toastie van. Replaced by facts about temperature and minutes.
- *Hero word on one line on phones.* It would be 130px tall on a tall screen, not "huge". Stacked two by two.
- *Drips on every edge.* A theme-park look. Limited to three, with straight edges elsewhere.
- *A numbered three-step builder.* The sundae itself shows what step you are on, so no numbers.
- *Pastel page with pink everywhere.* Pink is held back for the film, one dish and the visit block, so it means something.

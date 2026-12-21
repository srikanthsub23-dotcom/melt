# Image prompts

The bowls, sauces and toppings on the site are 3D renders, and the six scoops are one real photographed scoop tinted per flavour, because I found no free photo set that matches. They work as they are. To replace any of them, run a prompt below in a free image generator.

## How to swap one in

1. Generate the image and save it with the filename shown (`.png`, `.jpg` or `.webp`).
2. Put it in `media/replace/`.
3. Run `npm run images` while developing, or just `npm run build`.

The tool removes the flat blue background, fits the subject to the exact spot of the layer it replaces, splits bowls into a back and a front so scoops sit inside them, and rebuilds every size. Delete the file to go back. It warns you if a name is wrong or the picture is too small.

Tips: do the six scoops in one sitting with the same generator, so they look like one family. Look at the result at full size and reject anything with extra lumps, melted-together shapes or a glow around the edge. The large photos (`menu-ripple`, `menu-cone`, `menu-pot`, `story`) can be replaced the same way with your own photography; use at least 2400px wide on the section's exact colour.

Every prompt carries the same lighting wording on purpose. Copy a whole block and change nothing but the subject.

## Start here: the two that would help most

These are full photographs, so the background is the finished colour and nothing is cut out. Same three steps as below.

### `menu-glass.jpg`

Size 2400 x 3200, aspect ratio 3:4. **This one is new.** Three of the four food photos on the site are cones. Add this file and Long Spoon turns from a line in the list into a large dish.

> Studio product photograph, 3:4 portrait frame. One tall narrow sundae glass filled with clear layers: raspberry sauce, vanilla ice cream, sliced peach, more vanilla ice cream, chunks of golden honeycomb on top. A plain steel long-handled spoon stands in it. A little melted ice cream runs down the outside of the glass. The whole glass is in frame, centred, filling about 75 percent of the height. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shadow falling to the lower right on the ground. Background: one flat, even lilac, hex CDB8FF, edge to edge. Avoid: text, logos, labels, watermarks, props, table edge, horizon line, plastic or waxy texture, impossible or merged shapes, extra fingers, extra objects, vignette, depth-of-field blur on the subject, hands, cropped glass.

### `menu-ripple.jpg`

Size 3200 x 3000, aspect ratio 16:15. Replaces the current photo, where the blackberry patches were out of focus when it was taken.

> Studio product photograph, 16:15 landscape frame. One hand coming in from the lower right holds a wafer cone upright, slightly left of centre. On it, one generous scoop of warm white ice cream with sharp, dark ribbons of blackberry running through it, a few whole seeds visible, one thin drip running down the left side of the cone. Natural skin, short clean nails, no jewellery. Camera level with the scoop. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Background: one flat, even butter yellow, hex FFE27A, edge to edge. Avoid: text, logos, labels, watermarks, props, table edge, horizon line, plastic or waxy texture, impossible or merged shapes, extra fingers, extra objects, vignette, depth-of-field blur on the subject, cropped ice cream.

## Builder layers

## `base-wafer.png`

Size 2400 x 2400, aspect ratio 1:1.

> Studio product photograph, 1:1 square frame. One empty round waffle bowl, wider at the rim than the base, about 1.3 times as wide as it is tall. The far inside wall is visible above the near rim. Real baked waffle: golden brown, deep square grid, slightly uneven rim with darker toasted edges, a few crumbs caught in the grid. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `base-tub.png`

Size 2400 x 2400, aspect ratio 1:1.

> Studio product photograph, 1:1 square frame. One empty round ribbed ceramic ramekin, about 1.4 times as wide as it is tall. The far inside wall is visible above the near rim. Plain white glazed stoneware, vertical ribs, rounded lip, tiny variations in the glaze. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `base-coupe.png`

Size 2400 x 2400, aspect ratio 1:1.

**Hardest one to replace. The background shows through real glass, so a flat blue ground will tint it. Only use a result from a generator that can export true transparency; otherwise keep the current render.**

> Studio product photograph, 1:1 square frame. One footed glass sundae dish, wide bowl on a short stem and round foot, a two-centimetre layer of raspberry sauce in the bottom. Clear pressed glass with soft vertical facets, clean edges, glossy deep pink sauce with a slightly uneven top. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `scoop-strawberry.png`

Size 2400 x 2400, aspect ratio 1:1.

> Studio product photograph, 1:1 square frame. One single round scoop of strawberry ice cream, about 1.2 times as wide as it is tall, with a ragged lower skirt where it left the scoop. Colour: soft mid pink, flecked with darker pink fruit and a few tiny seeds. Real churned texture: torn ridges, small pits, the first shine of melting along the bottom edge. No cone, no bowl. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `scoop-pistachio.png`

Size 2400 x 2400, aspect ratio 1:1.

> Studio product photograph, 1:1 square frame. One single round scoop of pistachio ice cream, about 1.2 times as wide as it is tall, with a ragged lower skirt where it left the scoop. Colour: muted yellow-green, flecked with ground nut. Real churned texture: torn ridges, small pits, the first shine of melting along the bottom edge. No cone, no bowl. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `scoop-clotted.png`

Size 2400 x 2400, aspect ratio 1:1.

> Studio product photograph, 1:1 square frame. One single round scoop of clotted cream ice cream, about 1.2 times as wide as it is tall, with a ragged lower skirt where it left the scoop. Colour: warm ivory, faint vanilla specks. Real churned texture: torn ridges, small pits, the first shine of melting along the bottom edge. No cone, no bowl. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `scoop-chocolate.png`

Size 2400 x 2400, aspect ratio 1:1.

> Studio product photograph, 1:1 square frame. One single round scoop of dark chocolate ice cream, about 1.2 times as wide as it is tall, with a ragged lower skirt where it left the scoop. Colour: very dark brown, slightly matt, small ice crystals on the ridges. Real churned texture: torn ridges, small pits, the first shine of melting along the bottom edge. No cone, no bowl. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `scoop-blackcurrant.png`

Size 2400 x 2400, aspect ratio 1:1.

> Studio product photograph, 1:1 square frame. One single round scoop of blackcurrant ice cream, about 1.2 times as wide as it is tall, with a ragged lower skirt where it left the scoop. Colour: strong violet with a few darker streaks. Real churned texture: torn ridges, small pits, the first shine of melting along the bottom edge. No cone, no bowl. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `scoop-custard.png`

Size 2400 x 2400, aspect ratio 1:1.

> Studio product photograph, 1:1 square frame. One single round scoop of egg custard ice cream, about 1.2 times as wide as it is tall, with a ragged lower skirt where it left the scoop. Colour: deep buttery yellow, smooth. Real churned texture: torn ridges, small pits, the first shine of melting along the bottom edge. No cone, no bowl. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `sauce-fudge.png`

Size 2400 x 2400, aspect ratio 1:1.

> Studio product photograph, 1:1 square frame. A pour of hot chocolate fudge sauce, on its own, with nothing beneath it. It follows the top half of an invisible ball, like a cap: domed on top, hollow underneath, with five or six uneven runs down the front, the longest reaching just past half way. Colour: almost black brown, thick and glossy. The runs end in heavier rounded beads. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `sauce-raspberry.png`

Size 2400 x 2400, aspect ratio 1:1.

> Studio product photograph, 1:1 square frame. A pour of raspberry sauce, on its own, with nothing beneath it. It follows the top half of an invisible ball, like a cap: domed on top, hollow underneath, with five or six uneven runs down the front, the longest reaching just past half way. Colour: bright red-pink, slightly translucent at the thin edges, a few seeds. The runs end in heavier rounded beads. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `sauce-caramel.png`

Size 2400 x 2400, aspect ratio 1:1.

> Studio product photograph, 1:1 square frame. A pour of warm caramel sauce, on its own, with nothing beneath it. It follows the top half of an invisible ball, like a cap: domed on top, hollow underneath, with five or six uneven runs down the front, the longest reaching just past half way. Colour: amber, translucent where thin, deeper where it pools. The runs end in heavier rounded beads. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `sauce-condensed.png`

Size 2400 x 2400, aspect ratio 1:1.

> Studio product photograph, 1:1 square frame. A pour of condensed milk, on its own, with nothing beneath it. It follows the top half of an invisible ball, like a cap: domed on top, hollow underneath, with five or six uneven runs down the front, the longest reaching just past half way. Colour: ivory white, thick, soft edges. The runs end in heavier rounded beads. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `topping-sprinkles.png`

Size 2400 x 2400, aspect ratio 1:1.

> Studio product photograph, 1:1 square frame. About sixty sugar strands scattered as if over the top of an invisible ball, denser at the crown and thinning down the sides, nothing beneath them. Short matt strands in pink, white, pale green, lilac, yellow and orange, each lying at its own angle. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `topping-pistachio.png`

Size 2400 x 2400, aspect ratio 1:1.

> Studio product photograph, 1:1 square frame. Roughly crushed pistachio nuts scattered as if over the top of an invisible ball, denser at the crown, nothing beneath them. Mixed sizes from dust to half nuts, bright green inside, purple-brown skin on some. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `topping-honeycomb.png`

Size 2400 x 2400, aspect ratio 1:1.

> Studio product photograph, 1:1 square frame. Five or six broken chunks of honeycomb toffee piled at the crown of an invisible ball, with small crumbs falling down the sides, nothing beneath them. Golden, open bubbles on the broken faces, glassy caramel on the outside, sharp snapped edges. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `topping-cherry.png`

Size 1600 x 1600, aspect ratio 1:1.

> Studio product photograph, 1:1 square frame. One glossy red cocktail cherry with a thin curved green stem leaning to the right. Deep red, one small window-shaped highlight, slightly wrinkled where the stem joins. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.

## `topping-curl.png`

Size 1600 x 2400, aspect ratio 2:3.

> Studio product photograph, 2:3 portrait frame. Two rolled wafer curls side by side, leaning to the right, the front one a little lower. Thin baked wafer with a dark chocolate spiral stripe, open ends, crisp flaky edges. The whole subject is in frame, centred, filling about 70 percent of the picture. Camera 13 degrees above horizontal, looking straight at the middle of the subject. 100mm macro lens, f/11, everything sharp front to back. One large soft key light from the upper left, 45 degrees above and slightly in front. Weak neutral fill from the right at a quarter of its strength. Daylight white balance, 5500K. Soft shading on the lower right of the subject, one small crisp highlight on wet surfaces, no coloured light. Background: one flat, even, pure blue, hex 1F4FFF, edge to edge. Avoid: text, logos, labels, watermarks, hands, cutlery, props, table surface, horizon line, cast shadow on the background, reflections of the background colour, plastic or waxy texture, impossible or merged shapes, extra objects, vignette, depth-of-field blur on the subject, cropped edges.


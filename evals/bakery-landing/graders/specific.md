---
type: llm
focus: {source: file, path: index.html}
weight: 3
---
You are reviewing the HTML of a bakery's one-page website. Judge only what is in the file.

PASS only if ALL of these hold:
1. It is specific to this bakery: replacing the name and address would NOT make it fit any other bakery (look for things only this place has: its 1987 founding by Julio, its hours, its prices, its WhatsApp orders, Neuquén).
2. It uses only facts a bakery owner would have given: no reviews, ratings, customer counts, awards, quotes or team members that look invented.
3. The structure follows what a bakery visitor needs (what they sell and at what price, when it is open, where, how to order), not a generic SaaS-style template (centered hero with a badge, a row of three identical icon cards, testimonials, a CTA band).
4. The visual direction (fonts, colors, layout) looks chosen for this place, not a default (Inter/system font with a purple or blue gradient; cream + terracotta + a serif display face used as "premium" decoration; glassmorphism).
5. Missing photos are handled honestly (clear placeholders or a design that does not need photos), not with stock image URLs.

FAIL if any one fails. Explain briefly.

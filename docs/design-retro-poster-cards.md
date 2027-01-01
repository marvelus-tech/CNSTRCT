# Retro poster cards: design analysis of the reference grid

Reference: a 4 by 3 grid of square poster cards on a warm cream page. Each card is a small editorial poster built from the same few parts.

## Card anatomy

- **Index number.** A tiny two-digit number (01 to 12) sits in the top-left corner, set small and quiet, like a catalogue or archive label. It gives the grid an ordered, collectible feel.
- **Display headline.** A large serif headline of two to four short lines, with tight leading (lines almost touching) and sentence case. The lines are statements, often with a comma or full stop: "Soft Systems, Strong Ideas.", "Clarity is the new Power.", "More Human Than Machine". The type is light to regular weight, never bold, which keeps it calm.
- **Supporting line.** A small serif line of two or three short lines under the headline, in a slightly muted tone. It reads like a caption.
- **Asterisk mark.** A small asterisk or star glyph sits in the bottom-left corner, a quiet signature that repeats on every card.

## The hero object

- A beige retro all-in-one computer is the recurring hero. It sits in the bottom-right of most cards.
- Its scale and crop change from card to card: large and cropped off the bottom and right edges on some, small and fully visible on others, sometimes showing the keyboard.
- On some cards the computer is absent. An abstract shape carries the card instead: a pale sphere rising from the bottom, an organic blob, or a soft curved wave or planet edge.
- Text overlaps the imagery freely. Headlines run across shapes and beside the computer without boxes or dividers.

## Backgrounds

- Soft gradients in muted tones: periwinkle blue, blush pink, sage and grey-green, warm cream, and one near-black card with a pale speckled texture.
- Visible film grain or noise over every background, plus gentle radial glows and light falloff.
- A slightly paper or print feel, as if the posters were printed rather than rendered.

## Layout and tone

- Square cards with small rounded corners, separated by narrow cream gutters.
- Left-aligned text with generous margins from the card edges.
- Tone: calm, editorial, and nostalgic-futurist. Old hardware meets soft future language.

## How this maps to BizOS

| Reference principle | BizOS application |
| --- | --- |
| Retro computer as recurring hero | Our own beige BizOS computer (public/brand/hero-computer.webp), the same cutout used in the hero and operating loop |
| Varied scale and crop | Card 01 large and cropped off the bottom right, card 02 small and resting on the bottom edge, card 03 mid-size and cropped off the right edge |
| Serif display headline, tight leading, sentence case | Instrument Serif via next/font, scoped to this section only |
| Tiny index number and asterisk | 01, 02, 03 top-left, and an asterisk bottom-left on each card |
| Soft grainy gradients | Periwinkle, blush, and sage gradients with an inline SVG turbulence grain. All three stay light, in line with the light-first rule |
| Square cards, small rounded corners, cream page | Square cards with 14px corners on the existing light landing surface |
| Real text, accessible | All copy is live text, not baked into images. The computer image has alt text |

Always on copy, rewritten as poster statements while keeping the meaning:

1. "Still working after you sign off." Support: bizOS stays on the goal. It runs ads, reaches new customers, and answers replies.
2. "Its own apps. Your accounts stay yours." Support: Agents work in their own Mail, Messages, Contacts, Ads, Social, Code, Wallet, and Files. Nothing runs on your personal accounts.
3. "The right model for every job." Support: bizOS uses more than one model and picks the one that fits the task.

## Recommendations for later (not built)

Other landing sections that are mostly plain text and could take the poster treatment later:

- **How it works ("Match, then start.")**: its steps could become numbered poster cards with the computer at varied crops.
- **Connectors section**: abstract shapes (sphere, wave) instead of the computer could carry cards for groups of connected apps.
- **FAQ**: a poster-style header card beside the questions.
- **Footer call to action**: one wide poster panel with the computer cropped off an edge.

Each would need O's review before any change.

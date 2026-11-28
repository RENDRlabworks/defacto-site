# defacto-site

The site for Defacto, a dark, dense design language for small single-purpose components.

One long page on the kit's own canvas, lit by three small WebGL shaders in the kit's white and greys:

- **Hero**: white light from above over the canvas dot grid, and a live Defacto app screen (sidebar, page header, metric cards, a line chart, a timeline and a kanban board that moves on its own), tilting toward the pointer.
- **Gallery marquee**: components from the Defacto gallery.
- **Principles**: six tiles, each a working piece of the kit: an agent run, the hero number, the hatch, the five data shades, the two voices and the tokens.
- **Shades**: one white beam splitting into `data-1` to `data-5`.
- **Anatomy**: the kit's reference Storage component, driven by an At rest / Pending / Applied switch.
- **Kit**: the two `<link>` lines, a copy button, and the kit files as downloads.

## Stack

Vite + React, plain JavaScript. Lenis for smooth scroll. No CSS framework and no animation or WebGL library.

`src/kit/tokens.css` and `src/kit/defacto.css` are the Defacto kit, copied unchanged from the design system. Do not edit values there; regenerate them from the system instead. Everything else in `src/styles/` is the site layer and uses the kit's tokens. The kit has no marketing-scale type, so the headline sizes are the site's own.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/, works from any sub-path
npm run lint
```

Reduced motion turns off Lenis, the loops and the dashboard simulation, and every shader draws one still frame.

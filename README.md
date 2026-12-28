# Safar Hashim

Use Node 22.12+ and run `npm ci`, then `npm run dev`. Run `npm run build` to produce dist for hosting at the site root. Use `npm run preview` to inspect that build. The separate Safar.html is self-contained.

## Navigation

The local Vite preview plays the intro on each reload at the top. Add ?intro=1 to replay it in a production build. The first visit scans the silhouette in thermal colors and settles it into the cover. Click, scroll or press a key to skip. Selecting the silhouette artwork takes you to the introduction. About opens over the current position. Close with the button, Escape or the surrounding backdrop.

The seven project codes open individual views. The smaller project labels are direct GitHub links. Each project URL uses a hash such as `#work/molevia-ai` so no server rewrite is necessary. The desktop left column scrolls while the right stays in place. Narrow views use one flow. Use Next to browse, or the return control, Escape or browser Back to return to the corresponding index row. The two featured entries include the full case studies.

Contact includes a copy control and clocks. Select the keychain or SH mark to go back to the top.

## Files

- projects.js contains names, descriptions, poster paths and links. panels.js builds the directory, project views, and About interactions. The initials are assigned there.
- opening.js and main.js drive the GSAP and Lenis sequences. surfaces.js bends the images. ink.js transitions desktop previews. heat.js maps the artwork to the thermal palette and controls cooling and project distortion. pointer.js and trail.js create the pointer displacement and cooling thermal trail. chain.js renders the Three.js keychain.
- style.css and views.css contain responsive layouts. The crimson accent is #B51020.
- The seven supplied project posters appear in desktop previews and in project details. Each pairs a 1440 × 1920 WebP preview with an SVG detail view in public/posters. Text and QR codes remain vector shapes or type, with the original embedded artwork optimized for the web. About uses a drawing and a forest photograph.
- Barlow Condensed and Geist Mono are bundled through Fontsource. The original portfolio provided Geist. Font licenses are in public.

Reduced motion disables the loader, pinning, pointer effects and smooth scrolling. The site uses native dialogs, keyboard focus indicators and image fallbacks for browsers without WebGL.

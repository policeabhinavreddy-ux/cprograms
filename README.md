# bluenbeige ™ — Portfolio

**Live site:** https://policeabhinavreddy-ux.github.io/cprograms/

A responsive portfolio built with plain HTML, CSS and JavaScript. It opens with a cinematic **Nebula Leftover** sequence, then reveals ten vertically stacked chapters that visitors can scroll through naturally. The progress dots and header counter follow the active chapter. The final chapter closes with an animated bluenbeige living-world mark. No framework or build step is needed.

## Files

- `index.html` — portfolio copy, chapters, and intro structure
- `style.css` — colours, fonts, layouts, responsive styles, and motion
- `script.js` — intro canvas, sound toggle, chapter navigation, image references, two-view quote archive, popup notes, and animated finale
- `assets/favicon.svg` — browser tab icon

## Run locally

Double-click `index.html`. Google Fonts require an internet connection; system fallbacks are included. Optional local server: run `python -m http.server 8000` in this folder and visit `http://localhost:8000`.

## Edit the intro and design

- In `script.js`, edit `INTRO_TIMING` and `INTRO_CONFIG` near the top to change the beat timing, story lines, and nebula colours. The full intro takes 48 seconds; Skip appears after two seconds and the enter prompt appears at 40 seconds.
- Sound is generated with the Web Audio API: the toggle starts muted, then enables a descending supernova boom, filtered stardust and chime, low nebula ambience, and soft navigation whooshes. Sound begins only after the visitor enables it; no audio files are used.
- In `style.css`, edit the final `:root` variables to change the palette and font families. The current cosmos palette uses deep space `#0B0C10`, warm beige `#E8DFD1`, and celestial blue `#4A709A` / `#5B82A6`.
- In `index.html`, update the Google Fonts link. Inter and Cormorant Garamond provide the editorial display/body pairing, JetBrains Mono handles metadata, and Caveat is reserved for small handwritten notes.
- Edit chapter text in `index.html` and popup notes in the `details` object near the beginning of `script.js`. Section counters and dots are generated from the eight chapter sections. Each chapter label types to completion as soon as its section enters view, and its full text is available to screen readers from the start.
- Headings animate in by word, narrative paragraphs illuminate as they cross the viewport, and the four existing “What I’m doing now” cards form the interactive vertical stack. Their click popovers include short descriptions and planned deliverables; edit those in `details` and the `deliverables` map in `script.js`.
- The `bluenbeige™` wordmark uses `--brand-blue`, `--brand-orange`, and `--brand-beige`; the four-point star uses a warm orange and beige gradient. The Nebula headings use classic Cormorant Garamond and float directly on the dark background without a glass panel.
- The inline bluenbeige SVG combines a blue ocean, beige land, and a spark of life. The finale adds an orbiting point and drifting dust; adjust the mark in `index.html` and motion in `style.css`.
- Chapter 06 contains a two-view cinematic archive: Builders & Product Craft, then First Principles & Scale. Selecting a person updates the image, sourced quotation, and personal connection. The Elon panel uses a Wikimedia Commons portrait with its author and license credit shown in the archive; the other reference images load from the web.
- Chapters 07–08 are Contact and the Nebula closing page. The chapter counter and left navigation dots are generated from the eight chapter sections.

## Publish free on GitHub Pages

1. Create a public GitHub repository for the site.
2. Upload `index.html`, `style.css`, `script.js`, `README.md`, and `assets/` to the repository's `main` branch.
3. Open **Settings → Pages**.
4. Choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
5. Open the URL shown by GitHub Pages after deployment.

## Personalise before publishing

- Replace the short popup notes with your own specific memories.
- Add a portrait to `assets/` if you want one; the current design uses abstract artwork.
- Review the AINSAT wording and other education details for accuracy.
- Adjust the bluenbeige SVG mark or the drifting finale particles in `index.html` and `style.css` if you want a different signature.

Chapter 05 is the personal vision slide. Chapter 06 is the two-view cinematic archive, with figure selectors and sourced quotations. Chapters 07–08 are Contact and the closing Nebula page. Hand-sketched SVG details draw in where appropriate, and reduced motion is respected.

The reference images are loaded remotely and each selected image displays its source credit in the page:

- Steve Jobs: [Library of Congress / Bernard Gotfryd](https://commons.wikimedia.org/wiki/File:Steve_Jobs_(Apple_computer)_(LOC).jpg)
- Elon Musk: [Daniel Oberhaus / Wikimedia Commons, CC BY 2.0](https://commons.wikimedia.org/wiki/File:Elon_Musk_(33377877458).jpg)
- Sam Altman: [Heller Jonas, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Sam_altman_wearing_a_Loopt-Shirt.webp)
- Mark Zuckerberg: [Eirik Solheim, CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:Mark_Zuckerberg.jpg)
- Tanay Kothari: [official site](https://tanaykothari.com/)
- Alexander the Great: [Alexander Mosaic detail, CC0](https://commons.wikimedia.org/wiki/File:Alexander_the_Great_cropped.png)

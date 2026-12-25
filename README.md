# Yorgos Eliopoulos CV site

A one-page static CV styled as a macOS terminal, built with Astro. The finished site is in `dist/`: open `dist/index.html` in a browser.

## The prompt

Visitors can scroll the page as usual or type commands in the bar at the bottom: `about`, `career`, `work`, `experience`, `skills`, `education`, `contact`, `pdf`, `theme`, `clear`, `help`. Tab completes a command and the up arrow recalls earlier ones. Without JavaScript the full CV still shows, only the prompt is missing.

## Themes

The icons at the top right switch between Dark, Blue and Green. `theme dark`, `theme blue` and `theme green` do the same at the prompt. Blue is the default, and each visitor's choice is remembered in their browser. To change a theme's colours, edit its line at the top of `src/styles/site.css`.

## Edit it

1. Install Node 22.12 or later, then run `npm install`.
2. Run `npm run dev` and open the address it prints.
3. Change your details in `src/data/cv.json`. The page and the career timeline are both built from that file.
4. Run `npm run build` to update `dist/`.

| To change | Edit |
|---|---|
| Text, roles, small charts (`art`) | `src/data/cv.json` |
| Name in block letters, portrait | `src/data/art.json` |
| Colours and layout | `src/styles/site.css` (themes are at the top, name size is `--cell` in `.banner`) |
| Commands | `src/scripts/terminal.js` |
| Page structure | `src/pages/index.astro` |

The portrait is in `src/data/art.json`: `portrait` is the face and `portraitBackground` is the slashes around it. Three other versions are saved beside it: `art-original.json` (the first portrait), `art-no-frame.json` (head only) and `art-round-frame.json` (gold ring with a filled background). To use one, copy it over `art.json` and rebuild. A block cursor types it in; change `typingSeconds` in `src/scripts/terminal.js` to make it faster or slower. Visitors can click it to finish early, and it appears at once for anyone whose system asks for reduced motion.

To remove the portrait, delete the `<div class="portrait">` block in `src/pages/index.astro`.

The PDF in `public/` is a separate file, so replace it when the CV changes. This copy leaves out your phone number because the site is public.

## Publish it

Every push to `main` builds the site and publishes it to https://yorgosel.github.io/ (see `.github/workflows/pages.yml`). `dist/` is plain HTML, so it also works on any other static host.

## CV files

`cv/` holds the CV as a PDF and as Markdown. These copies leave out the phone number.

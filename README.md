# Myat Thu, the line

Portfolio of **Myat Thu**, a Service Desk Analyst in Melbourne working across
Microsoft endpoint, identity and cloud. The career is ridden as a transit line
through a schematic Melbourne, tilted in 3D under falling Matrix glyphs: as
you scroll, the camera flies to each station, a tram follows the line, and
the building where Myat worked or studied rises. It is deployed to GitHub
Pages.

**Live:** https://myatgthu.github.io/resume.io/

## The line

Departure, then Trinity College, RMIT University, MYER, Azured Consulting,
The Reject Shop, the certifications interchange and IPH Limited (you are
here). An after-hours branch runs to Poker Money and Off the clock, and the
line runs on, dashed, past AZ-104 to the last stop: "Your team", with the
email, LinkedIn and the CV.

Every stop is a real text panel, so the record reads in full with the city
hidden: to screen readers, search engines, print, and without script.

## Stack

Vanilla HTML, CSS and JS with no build step and no libraries. The rain is
one canvas. The map is an SVG plane and the buildings and signs are CSS 3D,
all inside one tilted, spun and scaled world that `main.js` points at the
stop being read. Headings decode out of glyphs as their stop arrives. With
reduced motion the rain stands still and the camera cuts between stations.

```
index.html            # the stops, and the city behind them
styles.css            # the rain, map, stations, buildings, panels
main.js               # rain, camera and tram, decoding headings
assets/               # portrait, Poker Money frames, CV, font, og image
cv/                   # CV source: cv.html, printed to assets/Myat-Thu-CV.pdf by render.cjs
.github/workflows/    # GitHub Pages: publishes index.html, styles.css, main.js and assets/
PRODUCT.md            # product truth for design work
DESIGN.md             # the design system
.claude/              # Claude Code skills used while building
```

## Notes

- Every fact traces to the CV in `assets/`, the owner's verification links,
  or the Poker Money README; nothing on the page is invented.
- `assets/og.png` is rendered from `.impeccable/og.html` with Playwright. Each
  shipped raster's `.json` sidecar records where it came from.
- The CV is designed in `cv/cv.html` and printed to `assets/Myat-Thu-CV.pdf`
  with `NODE_PATH=$(npm root -g) node cv/render.cjs` (needs the Playwright
  package). The Playwright CLI works too, served over HTTP so the font loads:
  `npx playwright pdf --paper-format=A4 http://127.0.0.1:8777/cv/cv.html assets/Myat-Thu-CV.pdf`.
- Design work used the [Impeccable](https://github.com/pbakaus/impeccable),
  taste and web-design-guidelines skills, with Addy Osmani's accessibility and
  seo skills for audits. Impeccable's design-detector hooks are configured per
  machine in `.claude/settings.local.json`, which is not committed; set them up
  with `/impeccable hooks on`. Its engine binary downloads on first run and is
  ignored by git.

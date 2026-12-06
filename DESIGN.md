---
name: Myat Thu, the line
description: A career ridden as a transit line through a schematic Melbourne, tilted in 3D under falling Matrix glyphs. As each stop is read, the camera flies to its station, a tram follows the line and the building there rises; every fact is in the stops, as text.
colors:
  bg: "#010803"
  glow: "#00ff66"
  head: "#d4ffe2"
  line-after: "#3ccf86"
  text: "#eafff0"
  text-2: "#b6e8c6"
  text-3: "#7cc497"
  edge: "rgba(0, 255, 102, 0.32)"
  panel: "rgba(1, 10, 4, 0.86)"
typography:
  name: "Archivo 600, clamp(3rem, 9vw, 5.6rem), wdth 92, -0.04em"
  stop: "Archivo 600, clamp(2rem, 5vw, 3.2rem), -0.025em"
  body: "Archivo 400, 17px / 1.6 (16px under 800px)"
  code: "system monospace 600, 12px caps, 0.14em"
components:
  - Rain
  - City (map, line, stations, buildings, signs, tram)
  - Bar
  - Stop panel
  - Decoding heading
---

# Design System: Myat Thu, the line

## Overview

The site is one ride. A fixed city sits behind the page: Matrix glyphs fall
on a canvas, and over them lies a schematic Melbourne (the Yarra, Port
Phillip Bay, a street grid) tilted back in 3D, with the career drawn on it as
a transit line. Stations, in order: Trinity College, RMIT University, MYER,
Azured Consulting, The Reject Shop, a certifications interchange, IPH Limited
(live). From IPH an after-hours branch runs to Poker Money and Off the clock,
and the line runs on, dashed, past AZ-104 to the last stop, "Your team".

The page itself is the stops: a departure panel with the name and the three
actions, then one panel per station, read top to bottom. As each stop
reaches the middle of the screen, the camera flies across the map to its
station, the tram rides the line there, the building at that station rises
and lights, its sign turns to face you, the bar names it, and the stop's
heading decodes out of glyphs.

This replaces every earlier world (the drafting sheet, the showroom, the
Nolan descent). There are no libraries and no build step: `index.html`,
`styles.css`, `main.js` and `assets/`.

## Colour

Everything is phosphor on black. `glow` is the line, the live state, links
on hover, the primary button and every label; `head` is the bright tip of a
falling glyph, the station rings and the tram. Body text is `text-2`, a soft
green that holds well above 7:1 on the panel; headings are `text`. The
after-hours branch is `line-after`, a step quieter than the main line; the
future line is the main colour, dashed and at 60%.

## Type

Archivo carries everything a person reads. Labels (stop codes, the bar,
facts terms, certification codes, station sign years) are the system
monospace in caps, which is the one Matrix voice in the type. Nothing under
12px.

## The city

- **Rain.** A canvas, glyphs 18px, half-width katakana and digits, one in
  twelve drawn bright, at about 22 frames a second, paused when the tab is
  hidden. Opacity 0.5, so the map reads over it.
- **Map.** A 2400 by 1600 SVG plane with a translucent fill, a 80px grid, the
  river and bay as quiet shapes and three spaced-out place labels.
- **Line.** 16px green, round joins, 45 degree turns, as transit maps are
  drawn. Certification ticks sit on it with their codes, alternating above
  and below so they never collide.
- **Stations.** A white ring on the line. Where Myat worked or studied, a
  building: four walls and a roof in CSS 3D, green window bands, its height
  scaled by `--k` (0.35 at rest, 1 when its stop is read, animated through a
  registered custom property). IPH's roof is lit.
- **Signs.** Each station's name and years, stood upright and counter-rotated
  to face the camera. At rest they are dimmed and three-quarter size; the
  current one is full and glowing.
- **Tram.** A bright dot with a halo that rides the route between the
  stations being read, including down the after-hours branch and back.

## Camera

`main.js` finds which two stops straddle the middle of the screen and how far
between them the reader is, eases that fraction, and interpolates the map
point, zoom and a small spin between their two camera settings. The map is
drawn from that: tilted 56 degrees, spun, scaled, and moved so the station
sits at 68% across and 58% down on wide screens (centred and 36% down on a
phone, where the panel sits low).

## Stop panel

A dark glass panel, 560px at most, with a 1px green edge, on the left of
wide screens and at the bottom on phones, so the station is always in view.
Order inside: code (stop number and dates), heading, where (role), text,
dashed points. The live stop's panel carries the glow edge and a lit square.
Certifications list each code, name, earned date and its verify link.

## Motion

Scroll-linked, never scroll-jacked: the native scroll drives the camera.
Headings decode over 700ms the first time their stop arrives. Buildings rise
over 900ms. State changes are 180ms on `cubic-bezier(0.2, 0, 0, 1)`.

With reduced motion the rain is drawn once and stands still, nothing
decodes, buildings do not animate, and the camera cuts from station to
station instead of flying. Without script the page is the stops over a still
overview of the whole line. Print drops the city and the bar and prints the
stops dark on white.

## Accessibility

The city is `aria-hidden` and holds nothing focusable; every fact is in the
stops as text. Decoding headings keep their real text in a visually hidden
span and scramble only an `aria-hidden` copy. One `h1`, then an `h2` per
stop. The skip link goes straight to the first stop. Every image has alt
text. Links and buttons are 44px or taller.

## Do's and don'ts

- Do keep every fact in the stops as text; the city only illustrates.
- Do keep the line schematic: 45 degree turns, stations evenly spaced, no
  claim that a station marks a real address.
- Don't put anything readable or actionable only in the city.
- Don't add a library for 3D or motion; CSS 3D and one canvas carry it.
- Don't invent a claim. Every fact traces to the CV, the signed position
  descriptions, the owner's verification links or the Poker Money README.

# Shalashian Deo — Portfolio

Personal portfolio of **Shalashian Deo**, Chairman & Managing Director of Matrix Group
(Deo Matrix · SCBC · Hezron Exports · Edson Voltx · Matrix My Tax).

A static website: no build step. Open `index.html` through any web server.

## Run locally

```bash
python -m http.server 5178
```

Then open http://localhost:5178

## Files

| Path | What it is |
|---|---|
| `index.html` | All page content |
| `app.css` | Styles (white & silver theme, mobile app layout under 860px) |
| `app.js` | Animations, tabs, WhatsApp links, social icons |
| `chrome.js` | 3D silver rings in the hero (Three.js) |
| `assets/` | Photos, logos, visiting card, CV PDF |
| `cv-source/cv.html` | Source of the downloadable CV. Print it to PDF to update `assets/Shalashian-Deo-CV.pdf` |

## Social media links

Open `app.js` and fill in the `url` for each network in the `SOCIAL` list near the top.
An empty `url` keeps the icon visible but not clickable.

## Deploy

Any static host works: GitHub Pages, Netlify or Vercel. Point the domain at the repository root.

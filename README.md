# Personal Portfolio

A 3D flythrough portfolio. Scrolling drives a Three.js camera along a path
through a starfield — past glowing nebulae, three project "planets", a
skills constellation and a timeline of nodes — while the real resume content
floats over it in glass panels. No build step: plain HTML/CSS/JS plus
Three.js loaded from a CDN via an import map.

Falls back to a static CSS background (no WebGL, no motion) automatically
when the browser lacks WebGL support or the visitor has requested reduced
motion — the page and its content stay fully usable either way.

## Structure

```
index.html      Markup for every zone (hero, about, skills, projects, experience, contact)
css/style.css   Design tokens, layout, glass panels, animations, responsive rules
js/scene.js     Three.js scene: starfield, nebulae, planets, timeline, scroll-driven camera
js/main.js      Nav toggle, active-zone tracking, scroll reveal, counters, contact form
```

## Customize it

Before publishing, replace the placeholders in `index.html`:

- Name, title and bio in the hero and about sections
- Skills tags to match your real stack
- Project cards — update links/descriptions, or add more
- Experience timeline entries
- Contact: email address (hero mailto link + contact section), GitHub/LinkedIn
  URLs, resume link
- The `<title>` and `<meta name="description">` tags in `<head>`

The contact form currently opens the visitor's email client via a `mailto:`
link (see `js/main.js`). To collect submissions server-side instead, point
the form at a service like Formspree, or wire it to a small backend.

## Run locally

No build step — just open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Deploy

Static site — deploy anywhere that serves plain files:

- **GitHub Pages**: the included workflow at `.github/workflows/deploy-pages.yml`
  publishes `main` automatically. Enable Pages in the repo settings with
  source "GitHub Actions".
- **Render**: connect this repo as a Static Site (see `render.yaml`), publish
  directory `.`.

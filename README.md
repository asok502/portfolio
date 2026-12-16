# Personal Portfolio

A clean, corporate-friendly portfolio site — no build step, plain HTML/CSS/JS.
Light and dark themes (toggle in the nav, remembered across visits), a subtle
ambient gradient backdrop (no particles), smooth scroll-reveal transitions
between sections, and lightweight CSS 3D tilt on cards and the hero photo
that follows the cursor.

## Structure

```
index.html      Markup for every section (hero, about, skills, projects, experience, achievements, contact)
css/style.css   Design tokens for both themes, layout, cards, animations, responsive rules
js/main.js      Theme toggle, 3D tilt, nav, active-section tracking, scroll reveal, counters, contact form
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

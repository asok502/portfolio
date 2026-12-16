# Personal Portfolio

A fast, framework-free personal portfolio site — plain HTML, CSS and vanilla
JS, no build step required. Dark theme, animated gradient background, scroll
reveal animations, animated stat counters, and a responsive layout with a
mobile nav.

## Structure

```
index.html      Markup for every section (hero, about, skills, projects, experience, contact)
css/style.css   Design tokens, layout, animations, responsive rules
js/main.js      Nav toggle, scroll reveal, counters, contact form handling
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

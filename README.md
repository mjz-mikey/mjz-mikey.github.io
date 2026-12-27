# mjz-mikey.github.io

Personal site of Saju Suresh (Mikey). Plain HTML, CSS and WebGL, with no build step.

- `index.html`: the text and contact links
- `css/style.css`: layout for each screen shape
- `js/main.js`: the particles, scenes and quotes

To run it locally: `python3 -m http.server`, then open http://localhost:8000.

## Publishing

Every push to `main` is checked and then published at https://mjz-mikey.github.io/ by `.github/workflows/deploy.yml`. If a check fails, the live site stays as it was.

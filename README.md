# Hamza Mazhar – resume site

A one-page resume site in plain HTML and CSS. No framework, no build step, no dependencies, no cookies, no tracking.

## Files

- `index.html`: all content
- `css/style.css`: layout and colours (dark theme)
- `js/main.js`: cursor spotlight, current-section highlight, and the scroll animations (optional; the page works without it)
- `service-worker.js`: removes a service worker that an older version of this site installed
- `assets/`: favicon, the CV PDF, and the Inter font (`assets/fonts/`, SIL Open Font License)

## Edit and preview

Edit `index.html` and open it in a browser. For a local server: `python3 -m http.server 8000` and open http://localhost:8000.

## Deploy

GitHub Pages, from the `main` branch, root folder.

## Licence

MIT for the code and text. The layout is modelled on [brittanychiang.com](https://brittanychiang.com); the code and text here are original. Inter is licensed under the SIL Open Font License (`assets/fonts/OFL.txt`).

# Digital Money, Explained

An interactive explainer on stablecoins, CBDCs and crypto, covering their economics, the monetary policy issues they raise, their geopolitics, and the policy choices facing governments, with India as a worked example. It has twelve tabs, five simulations, a scenario explorer, a policy builder and a pathways page that brings the lab results together.

## Run it locally

Open `index.html` in a browser. To get the same behaviour as on GitHub Pages, serve the folder instead:

```
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Deploy on GitHub Pages

1. Create a new repository on GitHub, for example `digital-money-explained`.
2. Upload every file in this folder, keeping the `assets/` folder and the empty `.nojekyll` file.
3. In the repository, go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
4. After a minute or two the site appears at `https://<your-username>.github.io/digital-money-explained/`.

Each tab has its own link, such as `#dollar` for the dollarisation lab, so you can link to a specific section.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page structure and the text of every tab |
| `assets/style.css` | Colours, type and layout |
| `assets/data.js` | Every data series, with its source |
| `assets/models.js` | The simulation models, with formulas in comments |
| `assets/charts.js` | Small SVG chart helpers and a SHA-256 function for the blockchain lab |
| `assets/app.js` | Tab logic, controls, narratives and recommendations |

The site uses no external libraries. Google Fonts loads Inter and Source Serif 4; if the fonts cannot load, the browser falls back to system fonts.

## Updating the data

Edit `assets/data.js`. Figures there date from late November 2026. The text in `index.html` and `assets/app.js` quotes some of the same figures, so search both for the old number when you update one.

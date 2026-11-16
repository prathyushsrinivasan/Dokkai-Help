# N2 読解 Reading Room

A static JLPT N2 reading app with mock tests and five practice collections. Hover over or tap underlined vocabulary to see kana readings and English meanings. Workbook passages link to scans of the corresponding pages.

## Run locally

From the repository root, run:

```sh
python3 -m http.server 8000 --directory dist
```

Open [http://localhost:8000](http://localhost:8000). You can also open `dist/index.html` directly in a browser. The app has no build step or external runtime dependencies.

## Put this on GitHub

With [GitHub CLI](https://cli.github.com/) installed, run the following from the extracted `n2-dokkai-reading-room` folder:

```sh
gh auth login
git init -b main
git add README.md dist
git commit -m "Add N2 Reading Room"
gh repo create n2-dokkai-reading-room --private --source=. --remote=origin --push
```

Use a private repository for this copy because it contains transcribed and scanned textbook and mock-exam material. Keep the font license files in `dist/fonts/`. The app credits the JMdict dictionary data and its license in the footer.

## Files

- `dist/index.html`, `dist/style.css`, and `dist/app.js` contain the reader.
- `dist/passages.js`, `dist/practice.js`, `dist/medium-practice.js`, and `dist/remaining-practice.js` contain the passage collections.
- `dist/scans/` and `dist/fonts/` contain the source scans and local fonts.

# ShotCaller MV
1. `npm install && npx playwright install chromium`
2. Edit `src/markup.html` / `src/dc.js`, run `./build.sh`
3. Open `dist/index.html` in a browser (or serve the folder). It's a single self-contained file.
4. Smoke test: `npm run test:smoke`
See CLAUDE.md for architecture notes.

# The Golden Crane Pool League

Mobile-first pool league tracker: React (Vite) + Tailwind on GitHub Pages, with a Google Sheet as the database (via a Google Apps Script web app).

## 1. Set up the Google Sheet backend

1. Create a blank Google Sheet.
2. **Extensions > Apps Script**. Replace the contents of `Code.gs` with `apps-script/Code.gs` (kept out of the public repo because it contains the seed player list and PINs).
3. Pick the `setup` function in the toolbar and click **Run**. Approve the permissions. This creates the `players`, `matches` and `hall_of_fame` tabs and adds the players.
4. **Deploy > New deployment > Web app**: Execute as **Me**, Who has access **Anyone**. Copy the **Web app URL** (ends in `/exec`).

If you later change `Code.gs`, use **Deploy > Manage deployments > Edit > New version**; the URL stays the same.

## 2. Run locally

```bash
npm install
copy .env.example .env   # paste your Web app URL into .env
npm run dev
```

Log in as an admin player (see the `players` sheet). Change the placeholder PINs in the Admin tab.

## 3. Deploy to GitHub Pages

1. Create a GitHub repo and push this project.
2. Keep `.env` in place (Vite bakes `VITE_API_URL` into the build), then run:

   ```bash
   npm run deploy
   ```

3. In the repo, **Settings > Pages**: source `gh-pages` branch (root). The site is at `https://<user>.github.io/<repo>/`.

## Notes

- Scoring is configurable in [src/constants.js](src/constants.js) (win 2, 2-1 loss 1, 2-0 loss 0).
- Tie-breakers: points, frame difference, frames won, head-to-head.
- Each pair of players can play once. Matches between players now in different leagues are ignored in the tables.
- PINs are checked server-side; only admins receive PINs. You can also edit scores or PINs directly in the sheet.
- Season reset saves the top two per league to `hall_of_fame`, then clears all matches.

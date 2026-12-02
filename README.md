# THREADS OF TIME — European Jewellery Virtual Museum

A fully static front-end. No backend, no platform dependency. All 24 exhibits
(PBR 3D replicas), the letters system, and the 3D "Jewellery Universe" gallery
are included and served from relative paths.

## Structure

- `index.html` — entry page
- `css/` — styles
- `js/` — all app code (ES modules)
- `models/` — 24 compressed GLB 3D models (~2–4 MB each)
- `images/` — exhibit photography and paintings
- `vendor/three/` — locally vendored Three.js r160 + addons (no CDN needed)

## Run locally

ES modules and GLB fetching require HTTP. From this folder:

```
python3 -m http.server 8000
# open http://localhost:8000
```

(Opening index.html directly via file:// is blocked by browser security for
module scripts — any static server works.)

## Deploy to GitHub Pages

1. Create a repository (e.g. `jewellery-museum`).
2. Push everything in this folder to the repo root:

   ```
   git init && git add -A && git commit -m "museum"
   git remote add origin https://github.com/<user>/<repo>.git
   git push -u origin main
   ```

3. Repo → Settings → Pages → Source: **Deploy from a branch** → Branch: `main` / root.
4. Site goes live at `https://<user>.github.io/<repo>/` (first build takes ~1 min).

`.nojekyll` is included so GitHub Pages serves all files as-is.

## Notes

- Google Fonts (Cormorant Garamond / Cinzel / EB Garamond) load from
  fonts.googleapis.com — internet required; everything else is local.
- Three.js is vendored locally, so the site does not depend on jsdelivr.

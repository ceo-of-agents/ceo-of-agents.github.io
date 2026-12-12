# ceo-of-agents.github.io

The landing page for [ceo-of-agents](https://github.com/ceo-of-agents/ceo-of-agents-core), a Claude Code plugin with a desktop app for macOS and Windows: a chief of staff and departments that work from one git repo you own.

## Preview locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## How it is built

Plain HTML and CSS with a little JavaScript for the animated hero, scroll effects, the clip play/pause controls, the product video button, the copy buttons and the download button order. There is no build step, no package manager and no third-party requests: the page loads only its own files.

The scenes under "How a day runs" and "Get it" are `figure.scene` blocks, each a muted looping `<video>` with a poster. `script.js` plays a scene only while at least half of it is on screen, starts loading it within 400 px of the viewport, adds the pause button (a pause by the visitor sticks) and, with reduced motion, shows the poster with a play button instead of autoplaying.

## Videos

`assets/media/product-video.mp4` (1080p) already starts fast (moov first). `assets/media/product-video-720.mp4` is the mobile encode, served below 760 px:

```sh
ffmpeg -i product-video.mp4 -vf scale=1280:-2 -c:v libx264 -preset slow -crf 29 -profile:v high -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart product-video-720.mp4
```

### Scenes

Five recordings in `assets/media/`, each with a `-poster.webp`: `dispatch.mp4`, `scene-org-chart.mp4`, `scene-department-chat.mp4`, `approve.mp4` and `scene-orgs.mp4`. All are 1442x902, 30 fps, H.264, no audio track, with the moov atom first (`-movflags +faststart`). Encode a new one like this, raising `-crf` if it is over 600 KB:

```sh
ffmpeg -i in.mov -an -vf "scale=1442:902,fps=30" -c:v libx264 -preset slow -crf 26 -profile:v high -pix_fmt yuv420p -movflags +faststart scene-x.mp4
```

## Docs (/docs)

The documentation site lives in `docs-site/` (Astro Starlight) and is published at https://ceo-of-agents.github.io/docs/. The note above, "no build step, no package manager", applies to the landing page; the docs have their own build.

Preview locally (opens http://localhost:4321/docs/):

```sh
cd docs-site && npm ci && npm run dev
```

Build with `npm run build` in `docs-site/` (output in `docs-site/dist/`).

The workflow `.github/workflows/pages.yml` builds the docs, copies the landing files at the repo root into `_site/`, puts the docs build in `_site/docs/`, checks the result and deploys it to GitHub Pages from `main`. Pull requests only build and check. Publishing requires switching Pages to "GitHub Actions" in the repo settings (Settings, Pages, Source); until then Pages keeps building from the branch, and `_config.yml` keeps the docs source out of that build.

## Licence

MIT, see [LICENSE](LICENSE).

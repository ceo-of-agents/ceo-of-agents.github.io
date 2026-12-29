# ceo-of-agents.github.io

The landing page for [ceo-of-agents](https://github.com/ceo-of-agents/ceo-of-agents-core), a free, open-source app for macOS and Windows: a chief of staff and departments of AI agents work from one git repo you own. Works with Claude Code today.

## Preview locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## How it is built

Plain HTML, CSS and JavaScript: `index.html`, `styles.css` and `script.js` at the repo root. There is no build step and no package manager. The page makes one third-party request, to GitHub's API for the list of releases, used for the download count and the download links. Only if GitHub does not answer, it makes a second one, to Shields.io, for the download count; if that fails too, it shows the last count that browser saw. Everything else it loads is its own files, and the graphics (logo mark, charts, icons, film grain) are inline in the HTML and CSS. The privacy page is `privacy/index.html`.

For search engines, `robots.txt`, the sitemap index `sitemap.xml` and `sitemap-pages.xml` are at the repo root, and the structured data (JSON-LD) is in the `<head>` of `index.html`; the docs build writes its own sitemap, `docs/sitemap-0.xml`. Add every new page outside the docs to `sitemap-pages.xml`.

`googleb7a16b1ba36cb7ae.html` at the repo root proves ownership of the site to Google Search Console and must stay there, unchanged. It is not a page, so it is in no sitemap.

The top of the page is one pinned, scroll-linked scene drawn on a single WebGL canvas (point sprites, one draw call per frame). Every state has a fallback:

- Without WebGL, the same scene is drawn with canvas 2D.
- Without canvas, or without JavaScript, the page is plain content: all text, real links and static charts.
- With `prefers-reduced-motion: reduce`, there is no pinning or scroll-linking: the scene is shown static and navigation jumps instead of scrolling.

The "Your OK" button, the copy buttons and the smooth-scroll navigation need JavaScript; every link, including the downloads and the docs, works without it.

## Docs (/docs)

The documentation site lives in `docs-site/` (Astro Starlight) and is published at https://ceo-of-agents.github.io/docs/. The note above, "no build step, no package manager", applies to the landing page; the docs have their own build.

Preview locally (opens http://localhost:4321/docs/):

```sh
cd docs-site && npm ci && npm run dev
```

Build with `npm run build` in `docs-site/` (output in `docs-site/dist/`).

The workflow `.github/workflows/pages.yml` builds the docs, copies the landing files at the repo root into `_site/`, puts the docs build in `_site/docs/`, checks the result and deploys it to GitHub Pages from `main`. Pull requests only build and check. Publishing requires switching Pages to "GitHub Actions" in the repo settings (Settings, Pages, Source); until then Pages keeps building from the branch, and `_config.yml` keeps the docs source out of that build.

## What's new pull request

The reusable workflow `.github/workflows/whats-new-pr.yml` opens a pull request that adds one line to the docs page "What's new" after a release. The release workflows of the plugin and the desktop app call it with `product` (`plugin` or `app`) and `tag` (for example `v0.48.0`). It reads the release notes from the calling repository, and `scripts/whats-new/add-entry.mjs` turns them into one sentence with fixed rules (no network, no AI). Edit the wording on the pull request branch if needed. The pull request is never merged automatically: merging publishes the site.

The calling repository needs the secret `SITE_PR_TOKEN`, passed as `site_token`: a fine-grained personal access token for this repository only, with Contents and Pull requests read and write. Without it the workflow fails with a clear message. Run the script tests with `node --test scripts/whats-new/*.test.mjs`.

## Licence

MIT, see [LICENSE](LICENSE).

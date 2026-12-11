# ceo-of-agents.github.io

The landing page for [ceo-of-agents](https://github.com/ceo-of-agents/ceo-of-agents-core), a Claude Code plugin with a desktop app for macOS and Windows: a chief of staff and departments that work from one git repo you own.

## Preview locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## How it is built

Plain HTML and CSS with a little JavaScript for the animated hero, scroll effects, the clip play/pause controls, the product video button, the copy buttons and the download button order. There is no build step, no package manager and no third-party requests: the page loads only its own files.

The scenes under "How a day runs" and "Get it" are `figure.scene` blocks. Scenes 2, 3 and 5 show a still image until a recording exists: add a `<video>` (see the comment in `index.html`) and `script.js` takes care of playback and the pause button.

## Videos

`assets/media/product-video.mp4` (1080p) is re-muxed with `-movflags +faststart`. `assets/media/product-video-720.mp4` is the mobile encode, served below 760 px:

```sh
ffmpeg -i product-video.mp4 -vf scale=1280:-2 -c:v libx264 -preset slow -crf 29 -profile:v high -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart product-video-720.mp4
```

## Licence

MIT, see [LICENSE](LICENSE).

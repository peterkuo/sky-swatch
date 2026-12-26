# Sky Swatch

Mix the sky outside your window into a quiet gradient swatch card and send it to someone far away.

**Live site:** <https://peterkuo.github.io/sky-swatch/>

**More tools:** [Web Apps directory](https://peterkuo.github.io/webApps/)

> Current release: `v002 · Beta` — refined release with improved PNG layout, streamlined mobile canvas, and cleaner postcard flow.

## What it does

- Opens to a sky preset matched to your local hour (**Mist**, **Noon**, **Golden**, **Blue hr**, **Night**), plus a manual **Rain** grey palette.
- Drag directly across the sky canvas with one finger (left/right for **hue**, up/down for **lightness**), or fine-tune with the sliders.
- Add an optional city name and one short note (up to 100 characters).
- **Share link** packs the palette, city, note, and timestamp into the URL `#card=...` fragment — never sent to a server.
- Recipients open directly to the full-screen sky gradient. Tap once to flip the card over and read the note, swatch hex stops, mood, and formatted timestamp.
- **Export PNG** renders a clean 1080 × 1350 archival cotton-paper color-chip card. Toggle text and hex codes inside **? → PNG export**.

## Privacy

Sky Swatch requires no account, backend, or external runtime CDN. Your message, city, and color adjustments live solely inside the URL `#` fragment when shared, and local preferences (language and PNG export toggles) stay in `localStorage`. Note that shared URL fragments remain visible in browser history and anywhere you paste the link.

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/sky-swatch/` with a fixed title and random cache buster. URL parameters, `#card=` fragments, notes, and user actions are strictly excluded. Local previews, offline launches, and downloaded HTML files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy and only updates when you tap **? → Check for updates and install**. Both modes work offline from their last complete cache.

With the page focused, press `Ctrl+S`, `⌘S`, or tap **? → Download offline HTML** to save a standalone single-file HTML snapshot that never updates itself even online.

- **iPhone / iPad:** In Safari, tap **Share → Add to Home Screen → Add**.
- **Android:** In Chrome, open the **⋮** menu and choose **Install** or **Add to Home screen**.

## Languages

Automatic uses the browser’s primary language, falling back to English if unsupported. Includes full UI and help/install/share shell across 18 languages (`en`, `zh-TW`, `zh-CN`, `ja`, `ko`, `es`, `pt`, `fr`, `de`, `it`, `ru`, `tr`, `ar`, `hi`, `bn`, `id`, `vi`, `th`).

## Version history

Open **? → Version history** while online to inspect or download older releases once subsequent versions are published. Each archived copy uses isolated preferences and never alters your active version.

## Limitations

- Color-chip accuracy depends on screen calibration and night-shift/True Tone display modes.
- URL `#card=` links carry the text inside the link itself; do not put secrets or sensitive personal details in a note.
- On older browsers without `navigator.share` or Clipboard API permission, a selectable link bar appears for manual copying.

## Development

Requires Node.js 22.15+ (or 24+) and Git. Run from the repository root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Open <http://127.0.0.1:4173/>. For a static/smoke check from the sibling workspace:

```sh
node ../webapp-kit/tools/stability-lint.mjs sky-swatch
node ../webapp-kit/tools/stability-smoke.mjs sky-swatch
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)

# Browser Glass

Tahoe wallpaper and glass styling for ChatGPT, Gemini, Gemini Enterprise (Vertex AI Search), DuckDuckGo, YouTube, HackerTube, Docker, GitHub, and Reddit, with Markentum daily reading lessons on the new tab page.

Version 0.9.3.

- Uses a still captured from the desktop's Tahoe wallpaper, sized to the display width.
- Aligns the wallpaper with the window's desktop position, with browser-frame compensation. Alignment updates on startup, resize, focus, and when a tab becomes visible.
- Gives ChatGPT a glass appearance with Catppuccin colors, blur, and high-contrast text selection.
- Gives Gemini the aligned Tahoe wallpaper, glass reading pane and controls, and JetBrainsMono Nerd Font, following its light or dark theme.
- Gives Gemini Enterprise at vertexaisearch.cloud.google.com the aligned Tahoe wallpaper, transparent outer surfaces, and a tint that follows the app's theme.
- Follows DuckDuckGo's light or dark theme and uses JetBrainsMono Nerd Font for search results.
- Blends supported sites' top navigation and left sidebars into the wallpaper with transparent backgrounds, preserving glass reading panes, cards and menus.
- Gives YouTube a clear, untinted wallpaper background, with glass surfaces following its light or dark theme.
- Hides YouTube's top bar and collapses its reserved space using CSS only.
- Redirects the YouTube homepage to HackerTube while preserving video and other YouTube links.
- Gives hackertube.org a wallpaper background, transparent header and sidebar, and glass video cards, with Catppuccin colors following the site's theme setting or system preference.
- Reveals the wallpaper around YouTube's watch-page player and disables its ambient background glow.
- Adds glass reading surfaces to Docker Docs, following its light or dark theme, and translucent sections on docker.com.
- Adds the wallpaper and glass posts and community panels to Reddit, following its light or dark theme.
- Starts the wallpaper and glass CSS at `document_start`, so the image can load while the page is still loading.
- Loads the wallpaper directly from extension CSS with a runtime extension URL override, and updates alignment styles only when window geometry changes in a visible tab.

## Install in Vivaldi

1. Open `vivaldi://extensions`.
2. Enable **Developer mode**.
3. Choose **Load unpacked** and select this folder.
4. Refresh ChatGPT, Gemini, Gemini Enterprise, DuckDuckGo, YouTube, HackerTube, Docker, GitHub, and Reddit tabs after loading the extension.

## Same extension ID on every Mac

The public `key` in `manifest.json` pins Browser Glass's ID to
`pmbjpoejlcgagpcelbcchgnffmcggofd`, regardless of username or checkout folder.
Keep this key unchanged. It is public identity data, not a private signing key.

When upgrading from 0.9.2, load this folder again with **Load unpacked** in each
Vivaldi profile and verify the ID above is enabled. Remove the old Browser Glass
entry after the new one works.
Repeat on the other Mac using the same updated checkout. Startup and homepage
URLs can then sync safely between Macs.

## YouTube homepage redirect

Browser Glass includes an enabled redirect rule in `redirect-rules.json`:

- Pattern type: Regular Expression
- Include pattern: `^https?://(www\.)?youtube\.com/?(\?.*)?$`
- Redirect to: `https://hackertube.org/`
- Example URL: `https://www.youtube.com/`

The rule applies to top-level page requests over HTTP or HTTPS, including
homepage query parameters. Video, Shorts, search, channel, and embedded-player
URLs remain available. YouTube's navigation within an already open page may
not make a new page request and therefore may bypass the redirect.

Reload Browser Glass at `vivaldi://extensions` after updating, and allow its
YouTube site access if prompted.

## Markentum start page

Markentum is now part of this extension. New tabs use the same bundled Tahoe
wallpaper, desktop alignment, dark tint, and 16px glass blur as Browser Glass.
The start page selects a lesson by local date and works offline.

Reload Browser Glass at `vivaldi://extensions`, then disable the separate
Markentum extension so only Browser Glass controls new tabs. In Vivaldi Settings
→ Tabs → New Tab Page, select **Start Page** and enable **Controlled by Extension**.
For startup windows, use **Last Session**, or add the unified page under
Settings → General → Startup with → Specific Pages. Use
`chrome-extension://pmbjpoejlcgagpcelbcchgnffmcggofd/index.html` for both startup
and homepage URLs on every Mac. Replace previous Browser Glass or Markentum
URLs, including those with IDs `fbcjcpafoenioeajhjniojncdbglcnen` and
`dmgmecciigkdhhocgmhfjjhhngdeenab`.

Generate or refresh lessons from your local reading vault:

```sh
python3 -B build-lessons.py
# Optional: --vault /path/to/books
```

`lessons.json` is a local, git-ignored cache of reading notes. Without it, the
wallpaper still appears and the page shows a setup hint.

## Verify wallpaper startup

Run `node --test tests/*.test.cjs` to check early wallpaper initialization on all supported sites, and window alignment on browser events.

Run `python3 -B -m unittest discover -s tests -v` for the reading-note parser.
The Node suite also checks daily selection and missing lessons.

## Match the Mac desktop wallpaper

The Mac setup script and a copy of this wallpaper live in the sibling
`personal/suitcase` repository. From that checkout, run this in Terminal
in your logged-in desktop session:

```sh
./set-mac-wallpaper.sh
```

The script sets external monitors in the current desktop session to the
extension's exact `tahoe-day.jpg` image with centered **Fill Screen** scaling.
The wallpaper is bundled in Suitcase, so the Mac does not need to have
Tahoe's wallpaper installed or download it separately. The script copies it to
`~/Library/Application Support/Browser Glass/tahoe-day.jpg` so the desktop image
keeps working if the repository moves. It requires Apple's Swift command-line
tools. Run it again on other Spaces if needed,
or after connecting another display. Load Browser Glass from this same folder
in Vivaldi so the browser and desktop use the same image.

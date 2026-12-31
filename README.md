# TypePop

[Open TypePop](https://hyawiigithub.github.io/typepop/) to preview and copy 512 text styles. Featured keeps the original 24 styles in order. Browse the [full collection](https://hyawiigithub.github.io/typepop/#all-styles) by category or open [ASCII art](https://hyawiigithub.github.io/typepop/#ascii) directly.

The 48 ASCII styles include banners, boxes and single-line designs. Use **Copy banners and boxes as code blocks** for Markdown chats. Banners use capitals, boxes wrap at 120 columns, and characters that cannot be represented in ASCII become question marks.

Type a message, or press **Ctrl K** (**⌘ K** on Mac) to look up a style by name or by pasting an example. Search recognizes the Unicode characters used by the generator. Ordinary text with rich-text formatting loses that formatting when pasted into the search field.

All conversion and search run in the browser. TypePop only saves favorites, theme and layout preferences on the device. Some apps and assistive technologies have limited support for styled Unicode, so use plain text for essential information.

## Development

Open `index.html` in a browser or run `python -m http.server 8000` from the repository root and visit `http://localhost:8000`. Use HTTPS or localhost for clipboard access. GitHub Pages publishes the root of `main` directly.

- `styles.js` defines the 24 featured styles.
- `library.js` adds alphabets, effects, combinations and frames.
- `ascii.js` defines the ASCII glyphs, renderers and matching logic.
- `app.js` handles search, rendering, favorites and copy actions.
- `motion.js` draws the cursor effect and copy animation.

The bundled Bricolage Grotesque, DM Sans and STIX Two Math fonts are distributed under their respective SIL Open Font Licenses in [fonts](fonts/).

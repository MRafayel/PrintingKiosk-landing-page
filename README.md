# EasyPrint — landing page

A one-page site explaining what the kiosk is and how somebody uses it.

It has no shared packages, no API calls, no environment variables, no built tooling in common. It can be copied anywhere and it will still work.

## Running it

There is no build step and there are no dependencies, so opening the file works:

```
open index.html
```

For a local server (needed only if you want correct relative-path behaviour identical to
production):

```
python3 -m http.server 8080
```

Then visit <http://localhost:8080>.

## Deploying

The whole site is static files. Upload the folder as-is to any static host — Cloudflare
Pages, Netlify, GitHub Pages, S3 + CloudFront, or an `nginx` document root.

If a host asks for build settings:

- **Build command:** leave empty
- **Output directory:** `.` (the repository root)

## Files

```
index.html          the page
assets/styles.css   all styling; the palette is at the top in :root
assets/main.js      ~50 lines: scroll reveal + sticky header border
assets/kiosk.webp   product render, 40 KB — served first
assets/kiosk.jpg    same image, 154 KB — fallback for older browsers
assets/logo.png       the mark as supplied — white on transparent, trimmed, 256 px
assets/logo-blue.png  the same mark in brand blue; this is the one the page shows
assets/logo-white.png white version, kept for use on a dark background
favicon.png           180 px, the mark on a brand-blue tile
```

## Editing

**Colours** are the ones the kiosk application uses, defined once at the top of
`assets/styles.css`:

| Variable | Value | Used for |
| --- | --- | --- |
| `--blue` | `#0669b7` | buttons, links, accents |
| `--navy` | `#092f4f` | headings, dark panels |
| `--blue-light` | `#e7f4ff` | tints, step numbers |

**Text** is all in `index.html` — there is no CMS and no templating, so changing a
sentence means editing that sentence.

**The logo** started as `assets/logo.png` — your artwork, white on transparency. I
trimmed its empty margin (it sat in the middle half of a 1024 px square, so it would have
rendered at half size), scaled it to 256 px, and produced two tinted copies from it.

The page uses `assets/logo-blue.png` in a plain `<img>`. That is deliberate: an earlier
version tinted the white original with a CSS mask, which is elegant but only pays off if
the mark appears in more than one colour — and here it is blue in both places. A plain
image renders everywhere with nothing to verify.

To recolour it, regenerate a tinted copy rather than editing the markup. Any tool that
can fill through an alpha channel will do; the page only ever points at the file name.

`favicon.png` is the mark on a `#0669b7` tile. If the artwork changes, regenerate the
tinted copies and the favicon from the new `logo.png` rather than editing them by hand.

**Replacing the product image:** put the new file in `assets/`, then regenerate the pair:

```
sips -s format jpeg -s formatOptions 72 source.jpg --out assets/kiosk.jpg
cwebp -q 78 source.jpg -o assets/kiosk.webp
```

Update the `width` and `height` attributes on the `<img>` in `index.html` to the new
pixel dimensions. They are there to stop the page jumping while the image loads, so they
must match the file.

## Notes

- No web fonts. The page uses the reader's system font, which means no extra network
  request and no flash of unstyled text.
- The scroll animation is skipped entirely for anyone whose system asks for reduced
  motion, and the page is fully readable with JavaScript switched off.
- Nothing is tracked and no third-party script is loaded.

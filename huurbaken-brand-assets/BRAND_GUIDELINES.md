# Huurbaken — Brand Guidelines

## Brand direction

**Your property. Your next chapter.**

Huurbaken's visual identity is calm, clear, and approachable. Deep green
communicates stability, mint adds a welcoming accent, and warm ivory keeps the
interface softer than a stark white canvas. The house mark connects the name
directly to residential property.

This handoff matches the identity used by the demonstration website:
[huurbaken-client.vercel.app](https://huurbaken-client.vercel.app).

## Supplied files

| File | Description |
| --- | --- |
| `logo.svg` | Deep-green wordmark and house outline with mint accents; transparent background |
| `logo-light.svg` | White wordmark and ivory house outline with mint accents; transparent background |
| `favicon.svg` | House mark on a rounded, deep-green square |
| `favicon.ico` | Browser icon containing 16, 32, 48, 64, 128, and 256 px versions |
| `BRAND_GUIDELINES.md` | This guide |

The logo lettering is converted to vector paths from Montserrat Bold. The SVGs
do not require an installed font, external stylesheet, or remote resource.
The ICO is generated from the supplied SVG favicon; it is not a renamed SVG.

## Logo variants

### Primary logo

Use `logo.svg` on white (`#FFFFFF`) or warm ivory (`#F7F5EE`) backgrounds.
Use this version for light documents, email signatures, and light website areas.

### Light logo

Use `logo-light.svg` on deep green (`#0B3D3B`) or another sufficiently dark,
uncluttered background. This is the reversed variant used by the site's
navigation and dashboard branding.

The final mint dot is part of the wordmark. Preserve the lowercase spelling,
house mark, relative spacing, and accent colors.

### Clear space and minimum sizes

- Keep clear space around the full logo of at least one-quarter of the house
  mark's height. Apply this spacing in the surrounding layout.
- Recommended minimum width for the full logo: **160 CSS px**.
- At smaller sizes, use the favicon/house mark instead of shrinking the wordmark.
- Use the included icon sizes for browser tabs and shortcuts.
- Scale proportionally; SVG is preferred when the required display size varies.

### Avoid

- Stretching, rotating, or changing the mark-to-wordmark proportions.
- Removing the mint dot or replacing the wordmark with another typeface.
- Adding shadows, gradients, outlines, or effects to the supplied logos.
- Placing the light logo on a light background or the primary logo on a dark one.
- Placing the logo over busy photography without a solid, contrasting area.

## Color palette

| Name | HEX | RGB | Role |
| --- | --- | --- | --- |
| Deep green | `#0B3D3B` | `11, 61, 59` | Primary brand color; navigation, buttons, headings |
| Mint | `#A8E6CF` | `168, 230, 207` | Accents, selected navigation, highlights, logo dot |
| Warm ivory | `#F7F5EE` | `247, 245, 238` | Page background and light house outline |
| Dark green text | `#172E2B` | `23, 46, 43` | Main body text |
| Muted green-grey | `#647470` | `100, 116, 112` | Supporting copy and secondary labels |
| Soft border | `#DCE5DF` | `220, 229, 223` | Borders and dividers |
| White | `#FFFFFF` | `255, 255, 255` | Cards and reversed wordmark |

Use dark text on mint backgrounds. Mint is an accent, not a substitute for dark
body text on white. Check contrast for the actual size, weight, and background
of text and controls; do not rely on color alone to convey status.

## Typography

### Headings — Lora

Use **Lora** for page headings, section headings, and editorial emphasis.
Regular and semibold weights provide the site's warm, considered character.

### Interface and body — Montserrat

Use **Montserrat** for body copy, navigation, labels, buttons, and data tables.
Regular, medium, and semibold weights establish the interface hierarchy.

### Wordmark — Montserrat Bold

The exported lowercase wordmark uses **Montserrat Bold (700)** with tight
tracking, matching the existing website treatment. It is outlined in the SVGs;
do not replace its paths with live text in a different font.

The website loads Lora and Montserrat through `next/font/google`. The fonts
themselves are not bundled in this asset folder.

Font references:

- [Lora on Google Fonts](https://fonts.google.com/specimen/Lora)
- [Montserrat on Google Fonts](https://fonts.google.com/specimen/Montserrat)
- [Montserrat source and license](https://github.com/JulietaUla/Montserrat)
- [Lora source and license](https://github.com/cyrealtype/Lora-Cyrillic)

Both families are available under the SIL Open Font License. Refer to their
respective font licenses when redistributing font files.

## Browser icon usage

The favicon uses a mint/ivory house mark on deep green. Its solid background
maintains a consistent appearance in both light and dark browser interfaces.

Example HTML for another website or document host:

```html
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" sizes="16x16 32x32 48x48 64x64 128x128 256x256" href="/favicon.ico">
```

Place the files at those URLs, or adjust the paths to their actual locations.

## Submission and handoff

- Live HTTPS link: https://huurbaken-client.vercel.app
- Git repository: https://github.com/imamrakib354/huurbaken-client
- Email attachment: `huurbaken-brand-assets.zip`

The archive contains this complete five-file folder. Supply both SVG logo
variants and both favicon formats. No account passwords, private keys, or
environment files belong in the client handoff.

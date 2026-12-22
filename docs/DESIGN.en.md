# Design criteria (good / bad)

[Tiếng Việt](DESIGN.md) · **English**

Drawn from the Apple Human Interface Guidelines: [App icons](https://developer.apple.com/design/human-interface-guidelines/app-icons) and [Materials](https://developer.apple.com/design/human-interface-guidelines/materials).
Sections marked (inferred) are how this project applies them, not Apple's wording.

## Icon

| Good | Bad |
|---|---|
| One idea, very few shapes, recognisable at taskbar size | Many details and decorative layers |
| Crisp edges | Soft, smeared, glowing edges |
| Solid or simple gradient background | Many colour blobs mixed together |
| Filled, overlapping, deliberately translucent shapes | Very thin lines, very sharp corners |
| Content centred | Shapes touching the edges |
| No text | Text inside the icon |

### Verdicts on the icon options

| Option | Result |
|---|---|
| 4: glass orb on black with a warm light ribbon | **Chosen**, the current icon |
| 3: glass orb on white | Backup |
| 5: glass toggle | Backup |
| 1, 2: flat colour tiles with heavy symbols | Rejected: tends to read as Android |
| 6: lens over a gradient bar | Rejected: cluttered inside |
| Rainbow rings, island pill (earlier round) | Rejected: looked like a knock-off OS |

Conclusion: favour depth, glass material and light on a minimal background. All options: [icon-options.png](images/icon-options.png).

## Glass (Liquid Glass)

| Good | Bad |
|---|---|
| Panels with text use **Regular** glass: blur and adjust background luminosity so text stays legible | Fully clear on any background, so text needs a halo to be read |
| **Clear** glass only over photos or video, with a 35% dark layer on bright content | Clear glass everywhere |
| Glass only for the control layer, used sparingly | Glass stacked on glass |
| Text and icons contrast clearly with the material | Pale grey text on thin glass |

## Type, in-app icons, layout (inferred)

| Good | Bad |
|---|---|
| A single icon set with one solid style | Each icon drawn differently |
| A font close to SF Pro (Inter), at most 2 weights | The Windows default font, many weights |
| Apple system colours, applied only when a control is on | Colour for decoration |
| Spacing in multiples of 4, concentric corner radii | Different spacing everywhere |
| Press sinks, opening springs, under 1 second | Motion purely for decoration |

## Do not use

Android/Material style, old iOS style (white cards, hairlines, blue text links), glossy 3D balls.

The icons and UI are original work drawn in code, inspired by Apple's public design pages. The project ships no Apple assets.

# BridgeCraft

A panel for **EffectCraft** that brings in layers from **VectorCraft** and **PhotoCraft** files, keeping layer names, order, editable shapes and gradients.

![BridgeCraft docked in EffectCraft with a 20-layer character](docs/images/bridgecraft.png)

## What it does

- Turns each top-level VectorCraft layer into its own shape layer, with its name and position in the stack.
- Keeps rectangles, ellipses, polygons and stars editable (size, corner radii, points, radii), and linear and radial gradients as gradients.
- Updates the artwork after you edit it in VectorCraft, without touching your keyframes, effects, masks or parenting.
- Imports PhotoCraft documents as a composition, using EffectCraft's own importer.
- Reports anything it had to approximate or skip.

Source files are only ever read, never modified. Each action is a single Undo step.

## Install

Requires EffectCraft 0.27.

1. Download `BridgeCraft.jsx` from the repository's Releases page, or use [`dist/BridgeCraft.jsx`](dist/BridgeCraft.jsx).
2. In EffectCraft, choose **File ▸ Scripts ▸ Install ScriptUI Panel…** and pick the file.
3. Open it from **Window ▸ BridgeCraft.jsx**.

You do not need to enable "Allow Scripts to Write Files and Access Network".

## Quick start

1. Save your artwork in VectorCraft **without compression**, or in PhotoCraft.
2. Click the folder icon and choose the file.
3. Click the purple button to bring in every layer, or tick some layers and use the button next to it.
4. Animate. When the artwork changes, save it and click the green button to update.

Hover over any button to see what it does.

The panel is available in English and Spanish. It follows EffectCraft's language, and the globe button switches it. See [Language](docs/USER_GUIDE.md#language) for details.

## Documentation

- [User guide](docs/USER_GUIDE.md): every control, how updating works, what converts, limits and troubleshooting.
- [Architecture](docs/ARCHITECTURE.md): how the code is organised, built and tested.
- [Changelog](CHANGELOG.md)

## Development

Needs Node.js. There are no dependencies to install.

```bash
node construir.mjs
```

```bash
EFFECTCRAFT_CLI=/path/to/effectcraft-cli node --test pruebas/
```

The first command builds `dist/BridgeCraft.jsx`; the second runs the test suite against a real `effectcraft-cli`.

## Sample character

The character in the screenshot is included as [`Personaje Gris.vectorcraft`](pruebas/ejemplos/Personaje%20Gris.vectorcraft). Use it to try the panel; the tests use it too.

## License

[MIT](LICENSE) © 2026 Luis Sanchez. The license covers everything in this repository, including the sample character.

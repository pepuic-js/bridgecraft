# Architecture

BridgeCraft ships as one ScriptUI script, `dist/BridgeCraft.jsx`, with no dependencies. `construir.mjs` builds it by joining the modules in `src/` in order. Code comments and identifiers are in Spanish.

## Flow

```
file → leer → convertir (figuras, pintura) → escribir → EffectCraft layers
                                                ↑
                                   panel (dibujo) drives it
```

| Module | Role |
|---|---|
| `src/idioma.js` | Language detection, the `T()` function and the English dictionary |
| `src/leer.js` | Reads the document and rejects unsupported files |
| `src/figuras.js` | Geometry: recognises live shapes and converts paths |
| `src/pintura.js` | Fills, strokes, dashes, gradients and colour conversion |
| `src/convertir.js` | Turns a document into an intermediate description, with warnings |
| `src/escribir.js` | Creates and updates EffectCraft layers |
| `src/dibujo.js` | Draws the icons, rows and messages |
| `src/panel.js` | The window, its state and its actions |

Reading and conversion do not depend on EffectCraft, so they are tested on their own. Everything is validated and converted before the project is changed.

All modules share one global object, `BridgeCraft`.

## Design decisions

**Internal commands.** Shapes are written through `__call`, the function EffectCraft uses to run its own commands. The public scripting API cannot set gradient colours, and writing property by property is much slower. This is not a public API, so a new EffectCraft version may need changes here. If `__call` is missing, the panel says so and does nothing.

**Link to the source file.** Each layer's comment stores a marker, `bridgecraft:1|` followed by JSON: source path, VectorCraft layer id, and fingerprints of the shapes as they last arrived. Updating uses it to find the layers and detect manual changes. Markers starting with `puente-craft:1|`, from before the project was renamed, are still read and are rewritten on update.

**One Undo step.** `BridgeCraft.enUnPaso` wraps each action in an undo group and restores the project if it fails.

**Object structure.** Each object becomes a group holding a subgroup with the shape and its transform, and its fills and strokes outside that subgroup. An uneven scale therefore does not distort the stroke.

**Language.** Spanish text in the code is the key, and `src/idioma.js` holds the English version. Write visible text as `T("…", values)`, or mark it with `/*T*/` if it is translated later. The tests fail if a text has no translation, a translation is unused, or Spanish text is left outside `T()`. The language comes from the `general.language` setting, because `app.isoLanguage` always returns `en_US` in EffectCraft 0.27.

**Panel drawing.** Icons are drawn as vector strokes in `onDraw`, so the panel needs no image files. EffectCraft redraws every control after each event, so rows use few points and shapes are cached. Widths are set explicitly because EffectCraft would otherwise size buttons by their hidden text.

## Tests

`pruebas/` uses Node's built-in test runner. Set `EFFECTCRAFT_CLI` to the path of `effectcraft-cli`; it is included in the EffectCraft package.

- `leer`, `figuras`, `pintura`, `convertir`: conversion without the app.
- `idioma`: translations, detection and the language button.
- `escribir`: layers created and updated inside `effectcraft-cli`.
- `panel`: the real panel, driven control by control.

Each run uses temporary folders and its own EffectCraft settings, so it does not touch yours.

## Releasing

1. Update the version in `package.json`, in the header in `construir.mjs`, and in `CHANGELOG.md`.
2. Run the tests, then `node construir.mjs`.
3. Commit, tag `vX.Y.Z` and attach `dist/BridgeCraft.jsx` to the release.

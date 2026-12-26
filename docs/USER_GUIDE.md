# User guide

## Controls

| Icon | Tooltip | What it does |
|---|---|---|
| Layers with an arrow (purple) | Import all | Brings in every layer that is not in the project yet |
| Checkbox with an arrow | Import selection | Brings in only the ticked layers; the badge shows how many are ticked |
| Two circular arrows (green) | Update | Re-reads the file and updates the ticked layers you already brought in, or all of them if none are ticked |
| Folder | Choose file | Chooses a `.vectorcraft` or `.pcraft` file |
| Circular arrow | Reload the list | Re-reads the list without changing your composition |
| Star | Editable rounded stars | Turns editable rounded stars on or off (see [Rounded stars](#rounded-stars)) |
| Globe | Switch to Spanish / English | Changes the panel's language; the letters show the current one |

Each row in the list shows a checkbox, a colour swatch, the layer name and its state: **new** (not in the project yet) or **added** (already brought in). The checkbox above the list ticks or unticks every layer.

The message box shows the result of the last action. If something was approximated or skipped, the details appear below it.

### Language

The panel opens in Spanish if EffectCraft is set to **Español**, and in English otherwise.

If EffectCraft's language is set to **Match System**, version 0.27 does not tell panels which language it is using, so BridgeCraft opens in English. Use the globe button if you prefer Spanish.

BridgeCraft remembers what you choose with the button. Switching back to the language it detects makes it follow EffectCraft again. If you change EffectCraft's language, reopen the panel to pick it up.

Changing the language does not rename layers already in your project.

Warnings from EffectCraft's own PhotoCraft importer are shown as EffectCraft writes them.

## Bringing layers in

Layers go into the active composition. If there is none, BridgeCraft creates one the size of the first artboard, 10 seconds long at 30 fps.

Layers that are already in the project are not duplicated.

You need to choose the file again each time you reopen the panel.

## Updating

Save the file in VectorCraft, then click the green button.

**Never touched:** the layer's transform, effects, masks, timing and parenting, and any shape property with keyframes or an expression.

**Updated:**
- Shape, fill and stroke values that are not animated, including ones you changed by hand in EffectCraft.
- Layer name, visibility, lock and blend mode, unless you changed them in EffectCraft.

**Left alone, with a warning:**
- A layer whose shapes you added or removed by hand.
- A layer with animation inside its shapes, if objects were added, removed or reordered in VectorCraft. This prevents the animation from moving to a different object.
- Layer opacity, when it changed in VectorCraft.

Do not reorder the groups inside a layer by hand: BridgeCraft identifies them by position.

If you move or rename the source file, it is treated as a different file.

## What converts

| VectorCraft | EffectCraft |
|---|---|
| Rectangle | Rectangle with per-corner radius |
| Ellipse | Ellipse |
| Polygon or star, no rounding | Polystar with points and radii |
| Rounded polygon or star | Exact path, or an approximate Polystar with the star button on |
| Any other path | Exact path |
| Fills and strokes | Fills and strokes, with dashes (up to three pairs) |
| Linear and radial gradients | Linear and radial gradients |

### Rounded stars

EffectCraft and VectorCraft calculate rounding differently. By default, rounded stars and polygons arrive as an exact path. With the star button on, they arrive as an editable Polystar whose rounding is approximate.

Each layer remembers the choice it was brought in with. To change it, delete the layer and bring it in again.

### Skipped, with a warning

Text, images, symbols, meshes, patterns, brushes, effects, clipping masks and opacity masks.

### Approximated

- Strokes aligned inside or outside are centred.
- CMYK, Lab and grey become RGB. CMYK colours are approximate and may look different.
- EffectCraft cannot blend a single object with other layers. If a layer holds one object, that object's blend mode and opacity move to the layer. If it holds several and the look may change, the panel warns you.
- A gradient applied along a stroke arrives as a regular gradient, currently without a warning.

## PhotoCraft files

The whole document is imported as a composition, so there are no per-layer checkboxes. Layers arrive as pixels.

Updating reloads the pixels. If you added, removed or reordered layers in PhotoCraft, import the document again.

## Performance

Measured on one machine:

- A single layer with 300 objects takes about 4 seconds to bring in.
- With 100 layers in the list, each click takes about 0.15 seconds to respond.

## Troubleshooting

| Problem | What to do |
|---|---|
| The file is reported as compressed | Save it again in VectorCraft without compression |
| The format version is not supported | BridgeCraft reads VectorCraft format versions up to 5 |
| "Tick at least one layer…" | No layer is ticked. Tick one, or use the purple button |
| The file cannot be found or read | Choose it again with the folder icon |
| The panel says EffectCraft is not compatible | BridgeCraft relies on internal functions of EffectCraft 0.27, which another version may not have. Your project is left unchanged |

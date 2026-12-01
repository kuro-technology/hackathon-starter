# Training drawings

Three drawings to build and test against, each with its true counts next to it:

| drawing | counts | what it shows |
| --- | --- | --- |
| `plan-1.pdf` | `plan-1.json` | A small house with a garden. Three symbols, a table titled "LEGEND", symbols kept clear of the furniture. |
| `plan-2.pdf` | `plan-2.json` | An office floor, in colour. Seven symbols, lookalikes (socket and double-socket), doors count, and a scope boundary: only the north wing is to be counted. The PDF holds only a picture of the sheet: no lines, no text. |
| `plan-3.pdf` | `plan-3.json` | A workshop. Twelve symbols on top of the furniture, doors and windows count, a legend with no title, a lettered variant (`socket-wp`), multipliers, demolished and hidden items. Its lines are broken: drawn in short, shuffled, slightly crooked pieces with gaps. |

The evaluation uses five other drawings. They get harder: more symbols, smaller symbols, symbols that differ only in a detail, symbols that
contain other symbols, text that is drawn as outlines (it reads on screen but is not text in the PDF), broken lines
as in `plan-3`, and a drawing that is only a picture, as `plan-2`.

## Rules for counting

- **The legend decides.** Answer with one count for every symbol in the legend, under the name the legend gives it. Upper or lower case does not matter: `SMOKE-DETECTOR` and `smoke-detector` are the same. A drawing can have more than one legend.
- **A symbol in the legend may not be on the plan.** Its count is 0.
- **Doors, windows and beds are symbols when the legend lists them.** A `door` is one door leaf with its swing; an opening without a leaf is not a door. A `window` is one glazed gap in an outside wall. A `bed` is any bed: single, double or hospital.
- **A multiplier counts.** A symbol with `3x` beside it stands for three of them.
- **A symbol inside another symbol is part of it.** If the legend has a circle, a square, and a circle in a square, the circle in a square
  counts once, as itself: not also as a circle and a square.
- **Letters make another symbol.** A socket with `WP` beside it is a `socket-wp`, not a `socket`, when the legend lists both.
- **A scope boundary limits the count.** If a heavy dashed boundary is marked "SCOPE", count only what lies inside it. That goes for doors and windows too.
- **Demolished items do not count.** They are drawn dashed and struck through, and a note on the drawing says so.
- **Only what is visible counts.** The PDFs have layers, and a layer can be switched off. Count what a person sees when they open the file.
- **The symbols in the legend itself do not count.**
- Symbols can be rotated and mirrored, and drawn at a different size, line weight or colour than on another drawing.
- **Everything else is not a symbol.** The drawings are full of furniture, trees, room stamps, dimension chains, leaders with notes, level marks, section arrows and grid bubbles. A round table is a circle, a shower tray is a square with a cross, a section arrow is a filled triangle: none is in the legend, so none counts.

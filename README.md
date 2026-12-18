# Building Area Calculator

Sketches a building from tape or laser measurements and works out its floor areas, by level and by type.
One file, no install, works offline: open `index.html` in a browser (Mac, Windows laptop or tablet).
Companion to the Plan Area Calculator (`~/Dev/area-calc`), which does land areas from title plans.

## Draw an area

1. Move the dot to where the area starts. The dot moves freely and draws nothing until a first point is set:
   type a distance and tap a direction, tap the arrows alone to walk it half a metre at a time, tap the sheet,
   or tap a corner of a finished area.
2. Press **Set point** (the centre of the arrows; Space on a keyboard). That is the first point of the area.
3. Type a wall length in metres, then tap a direction arrow. Or tap the direction first, type the length, press Enter.
   Lengths are kept as typed and shown to two decimals. Sums work: `3.2+1.45`.
4. Keep going around the building. Faint dashed circles mark the points that line up with where you started:
   tap one to run the wall straight to it.
5. Tap the first point (red ring) to close the area. If the last wall lands on the first point, it closes by itself.
   A grey dashed line shows how far the cursor is from the first point as you go.
6. Pick the type and the level, and name it if you want. The area is labelled on the sketch and added to the summary.
   The dot is free again: move it to the next area's start and press Set point.

On a laptop the on-screen arrows and keypad start hidden so the sketch has the room (**Show keypads** in the header
brings them back; on a touch screen they start shown). Everything works from the keyboard:

Keyboard: number keys, arrow keys, Home / PgUp / End / PgDn for the diagonals, Enter, Backspace, Esc to clear,
Space set point, C close, L / R turn, S splay, F fit, [ and ] zoom out and in, Ctrl/Cmd+Z undo, Shift+Ctrl/Cmd+Z redo.

Zoom: the − and + buttons, the mouse wheel or trackpad, a two-finger pinch on a touch screen, or [ and ]. Drag empty
space to pan. The sketch refits by itself when a wall runs off the sheet, so a large building (a warehouse) stays in view.

## Walls that are not square

- **Turn L / Turn R:** type the angle in degrees, press Turn L or Turn R, then type the wall length and press Enter.
  The turn is measured from the direction of the last wall.
- **Splay:** press Splay, enter how far the wall runs each way (say 2 right, then 1.5 up), press Splay again.
  One straight wall is drawn (2.50 m here). Needs only a tape, no angle.
- The diagonal arrows draw 45-degree walls directly.

Corners that are not square show their inside angle in red.

## More than one area, voids, levels

- **Next area:** move the dot to its start (see step 1) and press Set point.
- **Void:** move the cursor to where the void sits inside the floor and draw it there. A shape drawn inside an existing
  area is offered as a Void on that area's level. It shows hatched, with a negative area, and comes off that level's
  living area (or whichever type you pick under "Void comes off").
- **Levels:** all levels share one sheet. Draw each level beside the others and set its level when it closes.
- **Fixing an area:** tap it, then Edit (type, level, name), Reopen (back to walls, so Undo can step through them),
  Delete, or type a distance and an arrow to move the whole area. Drag a label to shift it.

## Summary and output

The table under the sketch lists every area by level, with voids negative, then totals by type across all levels and
the total building area. Each area is rounded to two decimals first and the totals add the rounded figures, so the
table always adds up.

- **Save / Open:** the job as a `.json` file. The current job is also kept in the browser between visits.
- **Print / PDF:** the sketch and the summary table.
- **Save picture:** the sketch as a PNG for the report.
- **Copy totals:** the summary as text.

## How it is checked

`node test.mjs` runs the maths: the floor from the recording of the old tablet app (it showed 84.7 m²), shapes with
known areas, angled walls, label placement, typed sums, and a two-level summary with a void. Run it after any change
to the `<script id="core">` block in `index.html`.

## Limits

- Metres only. No feet and inches.
- No curved walls.
- No Bluetooth laser input: lengths are typed.
- Wall lengths of a finished area cannot be edited in place: Reopen it, Undo back to the wall, and redraw from there.
- Areas are of the shape as drawn. What to measure to (outside of walls, inside, centreline) is the valuer's call.

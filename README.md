# Building Area Calculator

Sketches a building from tape or laser measurements and works out its floor areas, by level and by type.
One file, no install, works offline: open `index.html` in a browser (Mac, Windows laptop or tablet).
Companion to the Plan Area Calculator (`~/Dev/area-calc`), which does land areas from title plans.

## Draw an area

Moving the dot never draws. **Set point** (Space or Enter on a keyboard; the centre of the arrows or the wide button
under the keypad on a touch screen) does the drawing.

1. Move the dot to where the area starts: type a distance and tap a direction, tap the arrows alone to walk it half a
   metre at a time, tap the sheet, or tap a corner of a finished area.
2. Press **Set point**. That is the first point of the area.
3. Type a wall length in metres and tap a direction. The dot moves and the wall shows dashed with its length.
   Lengths are kept as typed and shown to two decimals. Sums work: `3.2+1.45`.
4. Press **Set point** to set the end of the wall. Until then the dot can still be adjusted, and Undo takes it back.
5. Keep going around the building. Faint dashed circles mark the points that line up with where you started:
   tap one to move the dot there, then Set point.
6. Close the area: tap the first point (red ring), or move the dot onto it and press Set point, or press C to close
   from the last point set. A grey dashed line shows how far the last point is from the first.
7. Pick the type and the level, and name it if you want. The area is labelled on the sketch and added to the summary.
   The dot is free again: move it to the next area's start and press Set point.

On a laptop the on-screen arrows and keypad start hidden so the sketch has the room (**Show keypads** in the header
brings them back; on a touch screen they start shown). Everything works from the keyboard:

Keyboard: number keys, arrow keys, Home / PgUp / End / PgDn for the diagonals, Space or Enter set point, Backspace,
Esc to clear, C close, L / R turn, F fit, [ and ] zoom out and in, Ctrl/Cmd+Z undo, Shift+Ctrl/Cmd+Z redo.

Zoom: the − and + buttons, the mouse wheel or trackpad, a two-finger pinch on a touch screen, or [ and ]. Drag empty
space to pan. The sketch refits by itself when a wall runs off the sheet, so a large building (a warehouse) stays in view.

## Walls that are not square

- **Along and across:** move the dot twice before setting the point (say 2 right, then 1.5 up), then Set point.
  One straight wall is drawn from the last point to the dot (2.50 m here). Needs only a tape, no angle.
- **Turn L / Turn R:** type the angle in degrees, press Turn L or Turn R, type the wall length and press Enter to move
  the dot along the turn, then Set point. The turn is measured from the direction of the last wall.
- The diagonal arrows move the dot at 45 degrees.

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

`node ui-test.cjs` drives the page in a headless browser with real key presses, clicks and taps (needs Playwright
installed globally). `node ui-test.cjs https://ryresu.github.io/building-area-calc/` runs the same checks on the live page.

Live copy: https://ryresu.github.io/building-area-calc/ (a push to `main` publishes it).

## Limits

- Metres only. No feet and inches.
- No curved walls.
- No Bluetooth laser input: lengths are typed.
- Wall lengths of a finished area cannot be edited in place: Reopen it, Undo back to the wall, and redraw from there.
- Areas are of the shape as drawn. What to measure to (outside of walls, inside, centreline) is the valuer's call.

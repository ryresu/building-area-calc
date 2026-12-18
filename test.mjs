// Run: node test.mjs   (checks the maths in index.html against known answers)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'index.html'), 'utf8');
const code = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const Core = new Function(code + '; return Core;')();

let fails = 0;
const near = (name, got, want, tol = 1e-6) => {
  const ok = Math.abs(got - want) <= tol;
  if (!ok) fails++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: got ${Number(got).toFixed(4)}, want ${want}`);
};
const is = (name, got, want) => {
  const ok = Object.is(got, want) || JSON.stringify(got) === JSON.stringify(want);
  if (!ok) fails++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
};
const N = 0, E = 90, S = 180, W = 270;
const box0 = (x, y, w, h) => [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }];

// 1. The floor drawn in the recording of the old tablet app, which showed 84.7 m2. Its labels were
//    rounded to one decimal (1.2, 8.8); 1.18 was seen being typed, and 8.82 is the length that closes.
let pts = Core.trace([[E, 1.18], [S, 3], [E, 5], [N, 10], [W, 15], [S, 3], [E, 8.82], [S, 4]]);
near('recording: closes on its start', Core.dist(pts[pts.length - 1], pts[0]), 0, 1e-6);
near('recording: area (old app showed 84.7)', Core.area(Core.ring(pts)), 84.72, 1e-6);

// 2. Shapes with known areas.
const rect = Core.ring(Core.trace([[E, 12.5], [N, 8.4], [W, 12.5], [S, 8.4]]));
is('rectangle has 4 corners', rect.length, 4);
near('rectangle area', Core.area(rect), 105, 1e-6);
near('rectangle perimeter', Core.perimeter(rect), 41.8, 1e-6);
const ell = Core.ring(Core.trace([[E, 10], [N, 4], [W, 6], [N, 5], [W, 4], [S, 9]]));   // 10x4 + 4x5
near('L-shape area', Core.area(ell), 60, 1e-6);
near('clockwise L-shape, same area', Core.area(ell.slice().reverse()), 60, 1e-6);
const tri = Core.ring(Core.trace([[E, 3], [N, 4]]).concat([{ x: 0, y: 0 }]));
near('3-4-5 triangle area', Core.area(tri), 6, 1e-6);
near('3-4-5 triangle perimeter', Core.perimeter(tri), 12, 1e-6);
// Octagon bay: 45-degree walls. Regular octagon side 2: area = 2(1+sqrt2) * 4.
const oct = Core.ring(Core.trace([0, 45, 90, 135, 180, 225, 270, 315].map(b => [b, 2])));
is('octagon closes on its start', oct.length, 8);
near('octagon area', Core.area(oct), 2 * (1 + Math.SQRT2) * 4, 1e-4);

// 3. Angled walls: a turn left of 45 from heading right goes up-right; splay 2 along + 1.5 across = 2.5.
near('turn left 45 from east', Core.norm360(E - 45), 45);
near('turn right 30 from north-west', Core.norm360(315 + 30), 345);
const sp = Core.step(Core.step({ x: 0, y: 0 }, E, 2), N, 1.5);
near('splay wall length', Core.dist({ x: 0, y: 0 }, sp), 2.5, 1e-6);
near('splay wall bearing', Core.bearingOf({ x: 0, y: 0 }, sp), 53.1301, 1e-3);

// 4. Corner angles, label point, point-in-shape, crossing walls.
near('L-shape inside corner', Core.interiorAngle(ell, 3), 270, 1e-6);
near('L-shape outside corner', Core.interiorAngle(ell, 1), 90, 1e-6);
near('reversed L-shape gives the same inside corner', Core.interiorAngle(ell.slice().reverse(), 2), 270, 1e-6);
const u = Core.ring(Core.trace([[E, 9], [N, 6], [W, 3], [S, 4], [W, 3], [N, 4], [W, 3], [S, 6]]));   // U: centroid in the gap
is('U-shape centroid is outside the shape', Core.pointIn(Core.centroid(u), u), false);
is('U-shape label point is inside the shape', Core.pointIn(Core.labelPoint(u), u), true);
const host = box0(0, 0, 10, 6), hole = box0(4, 2, 2, 2);                         // void in the middle of a floor
const lp = Core.labelPoint(host, [hole]);
is('label point avoids a void in the middle', Core.pointIn(lp, host) && !Core.pointIn(lp, hole), true);
is('rectangle does not cross itself', Core.selfIntersects(rect), false);
is('bow-tie crosses itself', Core.selfIntersects([{ x: 0, y: 0 }, { x: 4, y: 4 }, { x: 4, y: 0 }, { x: 0, y: 4 }]), true);

// 5. Typed lengths.
near('plain number', Core.parseExpr('1.18'), 1.18);
near('sum', Core.parseExpr('3.2+1.45'), 4.65, 1e-9);
near('precedence', Core.parseExpr('2+3*4'), 14);
near('divide and subtract', Core.parseExpr('12/2-0.5'), 5.5);
is('rubbish is NaN', Number.isNaN(Core.parseExpr('3..2')), true);
is('trailing operator is NaN', Number.isNaN(Core.parseExpr('3+')), true);
is('empty is NaN', Number.isNaN(Core.parseExpr('')), true);

// 6. Summary: two levels, a garage, and a stair void on the first level that shows negative.
const box = (x, y, w, h) => [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }];
const areas = [
  { id: 1, type: 'living', level: 'Ground', name: '', pts: box(0, 0, 12, 10) },          // 120
  { id: 2, type: 'garage', level: 'Ground', name: '', pts: box(12, 0, 6, 6) },           // 36
  { id: 3, type: 'living', level: 'First', name: '', pts: box(30, 0, 12, 8) },           // 96
  { id: 4, type: 'void', level: 'First', name: 'Stair void', deduct: 'living', pts: box(32, 2, 2.4, 1.85) },   // -4.44
  { id: 5, type: 'balcony', level: 'First', name: '', pts: box(42, 0, 1.5, 4) },         // 6
];
const sum = Core.summarise(areas);
is('levels in building order', sum.levels.map(l => l.level), ['Ground', 'First']);
near('void row is negative', sum.rows.find(r => r.id === 4).area, -4.44);
near('ground living', sum.levels[0].byType.living, 120);
near('first living net of void', sum.levels[1].byType.living, 91.56);
near('first level total', sum.levels[1].total, 97.56);
near('total living', sum.living, 211.56);
near('total garage', sum.byType.garage, 36);
near('total other than living', sum.other, 42);
near('total building area', sum.total, 253.56);
is('void is not a type of its own in the totals', 'void' in sum.byType, false);
// Rounded rows must add to the rounded total (three areas of 3.335 m2 -> 3.34 each -> 10.02).
const odd = [1, 2, 3].map(id => ({ id, type: 'living', level: 'Ground', name: '', pts: box(id * 10, 0, 2.3, 1.45) }));
near('totals add the rounded rows', Core.summarise(odd).total, 10.02, 1e-9);

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);

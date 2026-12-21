/**
 * Model view layout as a star schema.
 *
 * - One fact: the fact sits in the centre and its dimensions are spaced evenly on an ellipse
 *   around it, joined by straight lines. Rays from one centre never cross.
 * - Several facts (a galaxy): facts stack in a centre column. Dimensions shared by two or more
 *   facts go in the side columns at the height of the facts they serve; dimensions used by one
 *   fact go on that fact's outer side (above the top fact, below the bottom fact, or beside a
 *   middle fact).
 *
 * Lines run straight between card edges. Each edge records the fact ("many") end and the
 * dimension ("one") end for cardinality markers. Pure functions, unit-tested.
 */
import type { DataModel, TableRole } from '@/data/models';

export interface Box {
  name: string;
  role: TableRole;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Edge {
  /** The fact ("many") end. */
  from: string;
  /** The dimension ("one") end. */
  to: string;
  active: boolean;
  both: boolean;
  /** [fact end, dimension end], each on its card's border. */
  points: [[number, number], [number, number]];
}

export interface Layout {
  boxes: Box[];
  edges: Edge[];
  width: number;
  height: number;
}

export const CARD_W = 170;
export const CARD_H = 46;
const PAD = 28;
const GAP = 26;

type Pt = [number, number];
const centre = (b: Box): Pt => [b.x + b.w / 2, b.y + b.h / 2];

/** Where the ray from a box's centre towards `to` leaves the box. */
function exitPoint(b: Box, to: Pt): Pt {
  const [cx, cy] = centre(b);
  const dx = to[0] - cx;
  const dy = to[1] - cy;
  if (!dx && !dy) return [cx, cy];
  const t = Math.min(dx ? b.w / 2 / Math.abs(dx) : Infinity, dy ? b.h / 2 / Math.abs(dy) : Infinity);
  return [cx + dx * t, cy + dy * t];
}

function box(name: string, role: TableRole, cx: number, cy: number): Box {
  return { name, role, x: cx - CARD_W / 2, y: cy - CARD_H / 2, w: CARD_W, h: CARD_H };
}

/** Spread cards along a row centred on `cx`. */
function row(names: string[], roles: Map<string, TableRole>, cx: number, cy: number): Box[] {
  const span = names.length * CARD_W + (names.length - 1) * GAP;
  return names.map((n, i) => box(n, roles.get(n)!, cx - span / 2 + CARD_W / 2 + i * (CARD_W + GAP), cy));
}

/** Place cards in a column at their wanted heights, pushing down to avoid overlap. */
function column(wanted: { name: string; y: number }[], roles: Map<string, TableRole>, cx: number): Box[] {
  const out: Box[] = [];
  let floor = -Infinity;
  for (const w of [...wanted].sort((a, b) => a.y - b.y)) {
    const y = Math.max(w.y, floor);
    out.push(box(w.name, roles.get(w.name)!, cx, y));
    floor = y + CARD_H + GAP;
  }
  return out;
}

export function layoutModel(model: DataModel): Layout {
  const roles = new Map(model.tables.map((t) => [t.name, t.role]));
  const facts = model.tables.filter((t) => t.role === 'fact').map((t) => t.name);
  const dims = model.tables.filter((t) => t.role !== 'fact').map((t) => t.name);
  const factsOf = new Map(dims.map((d) => [d, [...new Set(model.relationships.filter((r) => r.toTable === d).map((r) => r.fromTable))]]));

  let boxes: Box[];
  if (facts.length <= 1) {
    const n = dims.length;
    const rx = Math.max(240, (n * (CARD_W + GAP)) / (2 * Math.PI) + CARD_W / 2);
    const ry = Math.max(140, rx * 0.55);
    boxes = [
      ...facts.map((f) => box(f, 'fact', 0, 0)),
      ...dims.map((d, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        return box(d, roles.get(d)!, Math.cos(a) * rx, Math.sin(a) * ry);
      }),
    ];
  } else {
    const stepY = CARD_H + GAP * 3;
    const factY = (i: number) => i * stepY;
    const factBoxes = facts.map((f, i) => box(f, 'fact', 0, factY(i)));
    const yOf = new Map(facts.map((f, i) => [f, factY(i)]));
    const sideX = CARD_W + GAP * 3;
    const left: { name: string; y: number }[] = [];
    const right: { name: string; y: number }[] = [];
    const top: string[] = [];
    const bottom: string[] = [];
    let side = 0;
    for (const d of dims) {
      const fs = factsOf.get(d) ?? [];
      if (fs.length !== 1) {
        const y = fs.length ? fs.reduce((n, f) => n + yOf.get(f)!, 0) / fs.length : 0;
        (side++ % 2 ? right : left).push({ name: d, y });
      } else if (fs[0] === facts[0]) top.push(d);
      else if (fs[0] === facts[facts.length - 1]) bottom.push(d);
      else (side++ % 2 ? right : left).push({ name: d, y: yOf.get(fs[0])! });
    }
    const lastY = factY(facts.length - 1);
    const sides = [...column(left, roles, -sideX), ...column(right, roles, sideX)];
    const sideTop = Math.min(0, ...sides.map((b) => b.y + CARD_H / 2));
    const sideBottom = Math.max(lastY, ...sides.map((b) => b.y + CARD_H / 2));
    boxes = [...factBoxes, ...sides, ...row(top, roles, 0, sideTop - stepY), ...row(bottom, roles, 0, sideBottom + stepY)];
  }

  // Shift everything so the top-left card sits at (PAD, PAD).
  const minX = Math.min(...boxes.map((b) => b.x));
  const minY = Math.min(...boxes.map((b) => b.y));
  boxes = boxes.map((b) => ({ ...b, x: b.x - minX + PAD, y: b.y - minY + PAD }));
  const byName = new Map(boxes.map((b) => [b.name, b]));

  // Role-playing relationships (the same fact and dimension twice) are offset so they run parallel.
  const seen = new Map<string, number>();
  const edges: Edge[] = [];
  for (const r of model.relationships) {
    const f = byName.get(r.fromTable);
    const d = byName.get(r.toTable);
    if (!f || !d) continue;
    const k = `${r.fromTable}|${r.toTable}`;
    const nth = seen.get(k) ?? 0;
    seen.set(k, nth + 1);
    const [fx, fy] = centre(f);
    const [dx, dy] = centre(d);
    const len = Math.hypot(dx - fx, dy - fy) || 1;
    const off = nth * 9;
    const ox = (-(dy - fy) / len) * off;
    const oy = ((dx - fx) / len) * off;
    let a: Pt;
    let b: Pt;
    if (facts.length <= 1) {
      // Star: straight rays from the centre fact.
      a = exitPoint(f, [dx, dy]);
      b = exitPoint(d, [fx, fy]);
    } else if (Math.abs(dx - fx) >= CARD_W) {
      // Side column: run between the facing side edges, so the line stays in the gap between columns.
      const s = Math.sign(dx - fx);
      a = [fx + (s * f.w) / 2, fy];
      b = [dx - (s * d.w) / 2, dy];
    } else {
      // Row above or below: from the fact's top/bottom edge to the dimension's facing edge.
      const s = Math.sign(dy - fy);
      a = [fx, fy + (s * f.h) / 2];
      b = [dx, dy - (s * d.h) / 2];
    }
    edges.push({ from: f.name, to: d.name, active: r.active, both: r.bothDirections, points: [[a[0] + ox, a[1] + oy], [b[0] + ox, b[1] + oy]] });
  }

  const width = Math.max(...boxes.map((b) => b.x + b.w)) + PAD;
  const height = Math.max(...boxes.map((b) => b.y + b.h)) + PAD;
  return { boxes, edges, width, height };
}

// ---------- Geometry helpers (exported for tests) ----------

function orient(a: Pt, b: Pt, c: Pt): number {
  return Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
}

/** True when two segments properly cross (touching at an end point does not count). */
export function segmentsCross(p1: Pt, p2: Pt, q1: Pt, q2: Pt): boolean {
  return orient(p1, p2, q1) * orient(p1, p2, q2) < 0 && orient(q1, q2, p1) * orient(q1, q2, p2) < 0;
}

export function boxesOverlap(a: Box, b: Box): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** True when a segment passes through the inside of a box (not just touching its edge). */
export function segmentHitsBox(p: Pt, q: Pt, b: Box, inset = 2): boolean {
  const x0 = b.x + inset;
  const y0 = b.y + inset;
  const x1 = b.x + b.w - inset;
  const y1 = b.y + b.h - inset;
  const corners: Pt[] = [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ];
  const inside = (pt: Pt) => pt[0] > x0 && pt[0] < x1 && pt[1] > y0 && pt[1] < y1;
  if (inside(p) || inside(q)) return true;
  return corners.some((c, i) => segmentsCross(p, q, c, corners[(i + 1) % 4]));
}

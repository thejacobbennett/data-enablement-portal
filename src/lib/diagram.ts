/**
 * Inverted-L semantic model layout: facts stack on the left, ordinary dimensions
 * span the top, and date dimensions span the bottom. Relationship lines stay
 * in the open area between the three groups, with distinct ports for each edge and orthogonal elbow routing.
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
  /** [fact port, right-angle elbow, dimension port]. */
  points: [Pt, Pt, Pt];
}

export interface Layout {
  boxes: Box[];
  edges: Edge[];
  width: number;
  height: number;
}

export const CARD_W = 190;
export const CARD_H = 46;
const PAD = 24;
const GAP = 24;
const ROW_GAP = 64;

type Pt = [number, number];

export function layoutModel(model: DataModel): Layout {
  const facts = model.tables.filter((t) => t.role === 'fact');
  const dims = model.tables.filter((t) => t.role === 'dim');
  const dates = model.tables.filter((t) => t.role === 'date');
  const center = (b: Box) => b.y + b.h / 2;
  const connected = (name: string) => model.relationships.filter((r) => r.fromTable === name).length;
  const laneX = PAD + CARD_W + GAP;
  const laneCount = Math.max(dims.length, dates.length, 1);
  const laneWidth = laneCount * CARD_W + (laneCount - 1) * GAP;

  let y = PAD + CARD_H + ROW_GAP;
  const factBoxes: Box[] = facts.map((t) => {
    const h = Math.max(CARD_H, connected(t.name) * 16 + 12);
    const b = { name: t.name, role: t.role, x: PAD, y, w: CARD_W, h };
    y += h + GAP;
    return b;
  });
  const bottomY = Math.max(PAD + CARD_H + 2 * ROW_GAP + CARD_H, y - GAP + ROW_GAP);
  const row = (tables: typeof dims, rowY: number): Box[] => {
    const span = tables.length * CARD_W + (tables.length - 1) * GAP;
    return tables.map((t, i) => ({
      name: t.name, role: t.role,
      x: laneX + (laneWidth - span) / 2 + i * (CARD_W + GAP),
      y: rowY, w: CARD_W, h: CARD_H,
    }));
  };
  const boxes = [...factBoxes, ...row(dims, PAD), ...row(dates, bottomY)];
  const byName = new Map(boxes.map((b) => [b.name, b]));
  const links = model.relationships.flatMap((r) => {
    const f = byName.get(r.fromTable);
    const d = byName.get(r.toTable);
    return f && d ? [{ r, f, d, a: [0, 0] as Pt, b: [0, 0] as Pt }] : [];
  });

  // Spread relationship endpoints on the inward-facing dimension edges.
  // Reverse the bottom row order; offset date lanes from business lanes.
  for (const d of boxes.filter((b) => b.role !== 'fact')) {
    const incoming = links.filter((l) => l.d === d)
      .sort((l, r) => (center(l.f) - center(r.f)) * (d.role === 'date' ? -1 : 1));
    const gap = Math.min(22, (d.w - 24) / Math.max(1, incoming.length));
    incoming.forEach((l, i) => {
      l.b = [d.x + d.w / 2 + (i - (incoming.length - 1) / 2) * gap + (d.role === 'date' ? 8 : 0),
        d.role === 'date' ? d.y : d.y + d.h];
    });
  }

  // Top relationships leave the fact in left-to-right dimension order.
  // Bottom relationships leave in reverse order, so an individual fact's
  // horizontal and vertical runs never cross each other.
  for (const f of factBoxes) {
    const outgoing = links.filter((l) => l.f === f)
      .sort((l, r) => {
        const ld = l.d.role === 'date';
        const rd = r.d.role === 'date';
        return ld !== rd ? Number(ld) - Number(rd) : (l.b[0] - r.b[0]) * (ld ? -1 : 1);
      });
    outgoing.forEach((l, i) => {
      l.a = [f.x + f.w, center(f) + (i - (outgoing.length - 1) / 2) * 16];
    });
  }

  const edges: Edge[] = links.map(({ r, f, d, a, b }) => ({
    from: f.name, to: d.name, active: r.active, both: r.bothDirections, points: [a, [b[0], a[1]], b],
  }));
  return {
    boxes, edges,
    width: laneX + laneWidth + PAD,
    height: bottomY + CARD_H + PAD,
  };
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

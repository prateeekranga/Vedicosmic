/** Pure geometry for the Yantra tool's drawings: no React, so tests can check it. */

export const PHI = (1 + Math.sqrt(5)) / 2;

export interface Pt { x: number; y: number }

/** Fibonacci squares and the quarter-circle arcs that run through them. Coordinates are y-up and
 *  unscaled (the first square has side 1); the tool flips and scales them. */
export interface FibArc { side: number; from: Pt; to: Pt; centre: Pt; square: { x0: number; y0: number; x1: number; y1: number } }

export function fibonacciArcs(count = 9): FibArc[] {
  const sizes: number[] = [];
  for (let i = 0; i < count; i++) sizes.push(i < 2 ? 1 : sizes[i - 1] + sizes[i - 2]);
  // squares are added to the right, above, left and below the growing rectangle in turn
  const squares: FibArc['square'][] = [{ x0: 0, y0: 0, x1: 1, y1: 1 }];
  let box = { ...squares[0] };
  for (let i = 1; i < count; i++) {
    const s = sizes[i];
    let sq: FibArc['square'];
    switch ((i - 1) % 4) {
      case 0: sq = { x0: box.x1, y0: box.y0, x1: box.x1 + s, y1: box.y0 + s }; break;   // right
      case 1: sq = { x0: box.x0, y0: box.y1, x1: box.x0 + s, y1: box.y1 + s }; break;   // above
      case 2: sq = { x0: box.x0 - s, y0: box.y1 - s, x1: box.x0, y1: box.y1 }; break;   // left
      default: sq = { x0: box.x1 - s, y0: box.y0 - s, x1: box.x1, y1: box.y0 };         // below
    }
    squares.push(sq);
    box = { x0: Math.min(box.x0, sq.x0), y0: Math.min(box.y0, sq.y0), x1: Math.max(box.x1, sq.x1), y1: Math.max(box.y1, sq.y1) };
  }

  const arcs: FibArc[] = [];
  let from: Pt = { x: 0, y: 1 };
  let centre: Pt = { x: 1, y: 1 };
  squares.forEach((sq, i) => {
    const side = sizes[i];
    const corners: Pt[] = [{ x: sq.x0, y: sq.y0 }, { x: sq.x1, y: sq.y0 }, { x: sq.x1, y: sq.y1 }, { x: sq.x0, y: sq.y1 }];
    if (i > 0) {
      // the arc starts where the last one ended and keeps the same tangent: its centre is the
      // corner next to that point which lies on the line through the last centre and the point
      const prev = arcs[i - 1];
      from = prev.to;
      const adjacent = corners.filter((p) => Math.abs(Math.hypot(p.x - from.x, p.y - from.y) - side) < 1e-9);
      const dx = from.x - prev.centre.x, dy = from.y - prev.centre.y;
      centre = adjacent.find((p) => Math.abs((p.x - from.x) * dy - (p.y - from.y) * dx) < 1e-9) ?? adjacent[0];
    }
    const adj = corners.filter((p) => Math.abs(Math.hypot(p.x - centre.x, p.y - centre.y) - side) < 1e-9);
    const to = adj.find((p) => Math.hypot(p.x - from.x, p.y - from.y) > 1e-9) ?? adj[0];
    arcs.push({ side, from, to, centre, square: sq });
  });
  return arcs;
}

/** Points of the logarithmic golden spiral r = a·e^(bθ), b = ln φ / (π/2): the radius grows by φ every quarter turn. */
export function goldenSpiralPoints(turns = 2.25, a = 1.6, step = 0.04): Pt[] {
  const b = Math.log(PHI) / (Math.PI / 2);
  const pts: Pt[] = [];
  for (let t = 0; t <= turns * 2 * Math.PI + 1e-9; t += step) {
    const r = a * Math.exp(b * t);
    pts.push({ x: r * Math.cos(t), y: r * Math.sin(t) });
  }
  return pts;
}

export interface Wireframe { name: string; vertices: Pt[]; edges: [number, number][]; faces: number; edgeCount: number; vertexCount: number }

const cyc = (a: number, b: number, c: number): [number, number, number][] => [[a, b, c], [c, a, b], [b, c, a]];
const signs = (p: [number, number, number]): [number, number, number][] => {
  const out: [number, number, number][] = [];
  for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) {
    const q: [number, number, number] = [p[0] * sx, p[1] * sy, p[2] * sz];
    if (!out.some((o) => o[0] === q[0] && o[1] === q[1] && o[2] === q[2])) out.push(q);
  }
  return out;
};

const SOLIDS: { name: string; faces: number; v: [number, number, number][] }[] = [
  { name: 'Tetrahedron', faces: 4, v: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]] },
  { name: 'Cube', faces: 6, v: signs([1, 1, 1]) },
  { name: 'Octahedron', faces: 8, v: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] },
  { name: 'Dodecahedron', faces: 12, v: [...signs([1, 1, 1]), ...cyc(0, 1 / PHI, PHI).flatMap(signs)] },
  { name: 'Icosahedron', faces: 20, v: cyc(0, 1, PHI).flatMap(signs) },
];

/** The five Platonic solids as wireframes: a fixed turn about the vertical and a tilt about the
 *  horizontal axis, then a flat (orthographic) projection, scaled so each fits a circle of radius `radius`. */
export function platonicWireframes(radius = 40, yaw = 0.5, pitch = 0.35): Wireframe[] {
  return SOLIDS.map(({ name, faces, v }) => {
    const R = Math.max(...v.map((p) => Math.hypot(...p)));
    const k = radius / R;
    const vertices = v.map(([x, y, z]) => {
      const x1 = x * Math.cos(yaw) + z * Math.sin(yaw);
      const z1 = -x * Math.sin(yaw) + z * Math.cos(yaw);
      const y2 = y * Math.cos(pitch) - z1 * Math.sin(pitch);
      return { x: x1 * k, y: -y2 * k };
    });
    // an edge joins the pairs of vertices that are closest together
    let min = Infinity;
    for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) min = Math.min(min, Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]));
    const edges: [number, number][] = [];
    for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) {
      if (Math.abs(Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]) - min) < 1e-6) edges.push([i, j]);
    }
    return { name, vertices, edges, faces, vertexCount: v.length, edgeCount: edges.length };
  });
}

export interface SriTriangle { up: boolean; points: [Pt, Pt, Pt] }

/** Nine triangles round a bindu at the origin (y down): four point up, five point down. Each is
 *  equilateral in shape and the sizes are chosen by eye, so this is a simplified figure, not the
 *  traditional proportions. `radius` scales it: the largest corner lies inside that circle. */
export function sriTriangles(radius = 80): SriTriangle[] {
  const k = radius / 98;
  const root3 = Math.sqrt(3);
  const ups: [number, number][] = [[-70, 62], [-52, 44], [-30, 26], [-12, 8]];            // apex y, base y
  const downs: [number, number][] = [[74, -56], [52, -42], [30, -26], [14, -14], [8, -6]]; // apex y, base y
  const mk = (up: boolean) => ([apex, base]: [number, number]): SriTriangle => {
    const hw = Math.abs(base - apex) / root3;
    return { up, points: [{ x: 0, y: apex * k }, { x: -hw * k, y: base * k }, { x: hw * k, y: base * k }] };
  };
  return [...ups.map(mk(true)), ...downs.map(mk(false))];
}

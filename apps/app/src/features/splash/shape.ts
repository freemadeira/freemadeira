/**
 * Turns SVG paths into a cloud of points that fills them evenly, so particles
 * can take their shape. A drawing is a list of shapes, one per path, drawn
 * over each other: a point is inside if it is inside any of them, the way
 * the eye reads the logo. Pure, with no Skia, so it runs under test.
 */
import { seededRandom } from "../../lib/seeded-random.ts";
import { sorted } from "../../lib/sorted.ts";

export interface Point {
  x: number;
  y: number;
}

export interface Bounds {
  height: number;
  left: number;
  top: number;
  width: number;
}

/** One path's closed outlines, filled the way SVG fills: nonzero. */
export type Shape = readonly (readonly Point[])[];

interface Span {
  from: number;
  to: number;
}

const ARITY = { C: 6, H: 1, L: 2, M: 2, Q: 4, V: 1, Z: 0 } as const;

type Command = keyof typeof ARITY;

/** No capture groups: Hermes leaves a match's `groups` empty, so each segment is split by hand. */
const SEGMENT = /[MLHVCQZ][^MLHVCQZ]*/giu;
const NUMBER = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/giu;

/** Straight pieces per curve: plenty for a shape filled with dots. */
const CURVE_STEPS = 10;

const isCommand = (letter: string): letter is Command => letter in ARITY;

interface Pen {
  contours: Point[][];
  start: Point;
  x: number;
  y: number;
}

const cubicAt = (points: readonly Point[], t: number): Point => {
  const [a, b, c, d] = points;
  if (!(a && b && c && d)) {
    return { x: 0, y: 0 };
  }
  const u = 1 - t;
  const wa = u * u * u;
  const wb = 3 * u * u * t;
  const wc = 3 * u * t * t;
  const wd = t * t * t;
  return {
    x: a.x * wa + b.x * wb + c.x * wc + d.x * wd,
    y: a.y * wa + b.y * wb + c.y * wc + d.y * wd,
  };
};

/** A quadratic is the cubic with its one control point lifted two thirds of the way. */
const quadraticAsCubic = (from: Point, control: Point, to: Point): Point[] => [
  from,
  {
    x: from.x + (2 / 3) * (control.x - from.x),
    y: from.y + (2 / 3) * (control.y - from.y),
  },
  {
    x: to.x + (2 / 3) * (control.x - to.x),
    y: to.y + (2 / 3) * (control.y - to.y),
  },
  to,
];

const lineTo = (pen: Pen, to: Point) => {
  pen.contours.at(-1)?.push(to);
  pen.x = to.x;
  pen.y = to.y;
};

const CURVE_TIMES = Array.from(
  { length: CURVE_STEPS },
  (_, index) => (index + 1) / CURVE_STEPS
);

const curveTo = (pen: Pen, points: Point[]) => {
  for (const t of CURVE_TIMES) {
    lineTo(pen, cubicAt(points, t));
  }
};

const pairs = (args: readonly number[], relative: boolean, pen: Pen) =>
  Array.from({ length: args.length / 2 }, (_, index) => ({
    x: (args[index * 2] ?? 0) + (relative ? pen.x : 0),
    y: (args[index * 2 + 1] ?? 0) + (relative ? pen.y : 0),
  }));

const trace = (
  pen: Pen,
  command: Command,
  args: readonly number[],
  relative: boolean
) => {
  const here = { x: pen.x, y: pen.y };
  const [first, second, third] = pairs(args, relative, pen);
  const offset = relative ? here : { x: 0, y: 0 };
  const value = args[0] ?? 0;
  switch (command) {
    case "M": {
      const start = first ?? here;
      pen.contours.push([start]);
      pen.start = start;
      pen.x = start.x;
      pen.y = start.y;
      return;
    }
    case "L": {
      lineTo(pen, first ?? here);
      return;
    }
    case "H": {
      lineTo(pen, { x: value + offset.x, y: pen.y });
      return;
    }
    case "V": {
      lineTo(pen, { x: pen.x, y: value + offset.y });
      return;
    }
    case "C": {
      curveTo(pen, [here, first ?? here, second ?? here, third ?? here]);
      return;
    }
    case "Q": {
      curveTo(pen, quadraticAsCubic(here, first ?? here, second ?? here));
      return;
    }
    default: {
      // Z: the outline closes back where it started.
      pen.x = pen.start.x;
      pen.y = pen.start.y;
    }
  }
};

/** Splits a run of numbers into one group per repeat of its command. */
const groups = (numbers: readonly number[], arity: number) =>
  arity === 0
    ? [[]]
    : Array.from({ length: Math.floor(numbers.length / arity) }, (_, index) =>
        numbers.slice(index * arity, index * arity + arity)
      );

/**
 * The closed outlines of a path, each as a polygon, curves cut into short
 * straight runs. Understands M, L, H, V, C, Q and Z in both cases, and the
 * implicit repeats SVG allows (extra pairs after an M are lines).
 */
export const pathContours = (d: string): Point[][] => {
  const pen: Pen = { contours: [], start: { x: 0, y: 0 }, x: 0, y: 0 };
  for (const segment of d.match(SEGMENT) ?? []) {
    const letter = segment.charAt(0);
    const body = segment.slice(1);
    const command = letter.toUpperCase();
    if (!isCommand(command)) {
      continue;
    }
    const relative = letter !== command;
    const numbers = (body.match(NUMBER) ?? []).map(Number);
    for (const [index, args] of groups(numbers, ARITY[command]).entries()) {
      const repeated = command === "M" && index > 0 ? "L" : command;
      trace(pen, repeated, args, relative);
    }
  }
  return pen.contours.filter((contour) => contour.length > 2);
};

/** Where each edge crosses the line at `y`, and which way it was heading. */
const crossings = (shape: Shape, y: number) => {
  const hits: { winding: number; x: number }[] = [];
  for (const contour of shape) {
    for (const [index, a] of contour.entries()) {
      const b = contour[(index + 1) % contour.length] ?? a;
      if (a.y <= y !== b.y <= y) {
        hits.push({
          winding: b.y > a.y ? 1 : -1,
          x: a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x),
        });
      }
    }
  }
  return sorted(hits, (left, right) => left.x - right.x);
};

/** The runs of one shape along the line at `y`, filled nonzero. */
const shapeSpansAt = (shape: Shape, y: number): Span[] => {
  const hits = crossings(shape, y);
  const spans: Span[] = [];
  const state = { winding: 0 };
  for (const [index, hit] of hits.entries()) {
    state.winding += hit.winding;
    const next = hits[index + 1];
    if (state.winding !== 0 && next) {
      spans.push({ from: hit.x, to: next.x });
    }
  }
  return spans;
};

/** The runs along the line at `y` that are inside any of `shapes`, merged where they meet. */
export const spansAt = (shapes: readonly Shape[], y: number): Span[] => {
  const ordered = sorted(
    shapes.flatMap((shape) => shapeSpansAt(shape, y)),
    (left, right) => left.from - right.from
  );
  const merged: Span[] = [];
  for (const span of ordered) {
    const last = merged.at(-1);
    if (last && span.from <= last.to) {
      last.to = Math.max(last.to, span.to);
    } else {
      merged.push({ ...span });
    }
  }
  return merged;
};

export const boundsOf = (shapes: readonly Shape[]): Bounds => {
  // Shapes hold contours, and contours hold points.
  const all = shapes.flat().flat();
  const xs = all.map((point) => point.x);
  const ys = all.map((point) => point.y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  return {
    height: Math.max(...ys) - top,
    left,
    top,
    width: Math.max(...xs) - left,
  };
};

/** Rows used to measure the area before picking a grid. */
const AREA_ROWS = 200;

export const areaOf = (shapes: readonly Shape[]): number => {
  const { height, top } = boundsOf(shapes);
  const row = height / AREA_ROWS;
  return Array.from({ length: AREA_ROWS }, (_, index) =>
    spansAt(shapes, top + (index + 0.5) * row).reduce(
      (sum, span) => sum + (span.to - span.from) * row,
      0
    )
  ).reduce((sum, value) => sum + value, 0);
};

/** The biggest of `shapes` by area. */
export const largestShape = (shapes: readonly Shape[]): Shape => {
  const best = { area: 0, shape: [] as Shape };
  for (const shape of shapes) {
    const area = areaOf([shape]);
    if (area > best.area) {
      best.area = area;
      best.shape = shape;
    }
  }
  return best.shape;
};

/** How far a dot may stray from its grid cell's centre, as a share of the cell. */
const JITTER = 0.9;

const gridPoints = (
  shapes: readonly Shape[],
  step: number,
  draw: () => number
): Point[] => {
  const { height, left, top } = boundsOf(shapes);
  const rows = Math.ceil(height / step);
  return Array.from({ length: rows }, (_, row) => {
    const y = top + (row + 0.5) * step;
    return spansAt(shapes, y).flatMap((span) => {
      const first = Math.ceil((span.from - left) / step - 0.5);
      const last = Math.floor((span.to - left) / step - 0.5);
      return Array.from(
        { length: Math.max(last - first + 1, 0) },
        (_cell, col) => {
          const x = left + (first + col + 0.5) * step;
          return {
            x: Math.min(
              Math.max(x + (draw() - 0.5) * step * JITTER, span.from),
              span.to
            ),
            y: y + (draw() - 0.5) * step * JITTER,
          };
        }
      );
    });
  }).flat();
};

/** Keeps `count` of `points`, chosen at random but the same for the same draw. */
const pick = (points: Point[], count: number, draw: () => number) => {
  const pool = [...points];
  for (const index of Array.from({ length: count }, (_, slot) => slot)) {
    const swap = index + Math.floor(draw() * (pool.length - index));
    const chosen = pool[swap];
    const current = pool[index];
    if (chosen && current) {
      pool[index] = chosen;
      pool[swap] = current;
    }
  }
  return pool.slice(0, count);
};

/** Each retry tightens the grid by this much, until it holds enough dots. */
const TIGHTEN = 0.92;

/**
 * Exactly `count` points spread evenly over the inside of `shapes`, in a
 * random order: a jittered grid, so the fill reads as grain rather than
 * clumps, thinned at random to the count.
 */
export const fillPoints = (
  shapes: readonly Shape[],
  count: number,
  seed: number
): Point[] => {
  const draw = seededRandom(seed);
  const area = areaOf(shapes);
  if (count <= 0 || area <= 0) {
    return [];
  }
  const attempt = (step: number): Point[] => {
    const points = gridPoints(shapes, step, draw);
    return points.length >= count ? points : attempt(step * TIGHTEN);
  };
  return pick(attempt(Math.sqrt(area / count)), count, draw);
};

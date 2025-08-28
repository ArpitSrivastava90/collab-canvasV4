import {
  Camera,
  Color,
  Layer,
  LayerType,
  PathLayer,
  Point,
  Side,
  XYWH,
} from "@/types/canvas";
import { clsx, type ClassValue } from "clsx";

import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const COLORS = [
  "#FF6B6B", // Vibrant Red
  "#F72585", // Hot Pink / Magenta
  "#8338EC", // Bright Violet
  "#3A86FF", // Clear Blue
  "#00BFFF", // Deep Sky Blue
  "#06D6A0", // Mint Green (bold, not too pale)
  "#32CD32", // Lime Green
  "#FF9F1C", // Deep Orange
  "#FF1654", // Crimson
  "#4ECDC4", // Strong Turquoise
];

// How Did this works ?

export function connectionIdToColor(connectionId: number): string {
  return COLORS[connectionId % COLORS.length];
}

// 0 --> 5 = 0
// 1 --> 5 = 1
// 7 --> 5 = 2

export function pointerEventToCanvasPoint(
  e: React.PointerEvent,
  camera: Camera
) {
  return {
    x: Math.round(e.clientX) - camera.x,
    y: Math.round(e.clientY) - camera.y,
  };
}

export function colorToCss(color: { r: number; g: number; b: number }) {
  return `#${color.r.toString(16).padStart(2, "0")}${color.g
    .toString(16)
    .padStart(2, "0")}${color.b.toString(16).padStart(2, "0")}`;
}

export function resizeBounds(bounds: XYWH, corner: Side, point: Point): XYWH {
  const result = {
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height,
  };

  if ((corner & Side.Left) === Side.Left) {
    result.x = Math.min(point.x, bounds.x + bounds.width);
    result.width = Math.abs(bounds.x + bounds.width - point.x);
  }

  if ((corner & Side.Right) === Side.Right) {
    result.x = Math.min(point.x, bounds.x);
    result.width = Math.abs(point.x - bounds.x);
  }

  if ((corner & Side.Top) === Side.Top) {
    result.y = Math.min(point.y, bounds.y + bounds.height);
    result.height = Math.abs(bounds.y + bounds.height - point.y);
  }

  if ((corner & Side.Bottom) === Side.Bottom) {
    result.y = Math.min(point.y, bounds.y);
    result.height = Math.abs(point.y - bounds.y);
  }

  return result;
}

export function findIntersectingLayersWithRectangle(
  layerIds: readonly string[] | null,
  layers: ReadonlyMap<string, Layer>,
  a: Point,
  b: Point
) {
  if (!layerIds) return []; // 🔥 avoid crash

  const rect = {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    width: Math.abs(a.x - b.x),
    height: Math.abs(a.y - b.y),
  };

  const ids: string[] = [];

  for (const layerId of layerIds) {
    const layer = layers.get(layerId);
    if (!layer) continue;

    const { x, y, width, height } = layer;

    if (
      rect.x + rect.width > x &&
      rect.x < x + width &&
      rect.y + rect.height > y &&
      rect.y < y + height
    ) {
      ids.push(layerId);
    }
  }

  return ids;
}

export function getContrastingTextColor(color: Color) {
  const luminance = 0.299 * color.r + 0.587 * color.g + 0.114 * color.b;
  return luminance > 182 ? "black" : " white";
}

// Function to convert penPoint to Pathlayers
export function penPointsToPathLayer(
  points: number[][],
  color: Color
): PathLayer {
  if (points.length < 2) {
    throw new Error("Cannot transform points with less than 2 points");
  }

  let left = Number.POSITIVE_INFINITY;
  let top = Number.POSITIVE_INFINITY;
  let right = Number.NEGATIVE_INFINITY;
  let bottom = Number.NEGATIVE_INFINITY;

  for (const point of points) {
    const [x, y] = point;
    if (left > x) {
      left = x;
    }
    if (top > y) {
      top = y;
    }
    if (right < x) {
      right = x;
    }
    if (bottom < y) {
      bottom = y;
    }
  }

  return {
    type: LayerType.Path,
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
    fill: color,
    points: points.map(([x, y, pressure]) => [x - left, y - top, pressure]),
  };
}

/**
 * Convert a stroke (polygon from perfect-freehand) into an SVG path string.
 * This creates a smooth closed path you can use inside <path d="..." />.
 */
export function getSvgPathFromStroke(stroke: number[][]): string {
  // If stroke is empty, return nothing
  if (!stroke.length) return "";

  // Start building the path with "Move to" (M) and "Quadratic curve" (Q)
  const d = ["M", stroke[0][0], stroke[0][1], "Q"];

  // Loop through all stroke points
  for (let i = 0; i < stroke.length; i++) {
    // Current point
    const [x0, y0] = stroke[i];
    // Next point (wrap around to the first point at the end)
    const [x1, y1] = stroke[(i + 1) % stroke.length];

    // Push current point, then midpoint (for smooth curve)
    d.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
  }

  // Close the path (important for filled strokes)
  d.push("Z");

  // Join everything into a single string
  return d.join(" ");
}

"use client";

import { useSelectionBound } from "@/hooks/use-selection-bounds";
import { useSelf } from "@/liveblocks.config";
import { Side, XYWH } from "@/types/canvas";
import { memo } from "react";

interface SelectionBoxProps {
  onResizeHandlePointerDown: (
    e: React.PointerEvent,
    side: Side,
    initialBounds: XYWH
  ) => void;
}

const HANDLE_WIDTH = 8;

export const SelectionBox = memo(
  ({ onResizeHandlePointerDown }: SelectionBoxProps) => {
    // If only one layer is selected → soleLayerId

    useSelf((me) =>
      me.presence.selection.length === 1 ? me.presence.selection[0] : null
    );

    // Hide handles if selection is an ellipse

    // Bounding box around the current selection
    const bounds = useSelectionBound();
    if (!bounds) return null;

    return (
      <>
        {/* Blue outline around selection */}
        <rect
          className="fill-transparent stroke-blue-500 stroke-1 pointer-events-none"
          style={{
            transform: `translate(${bounds.x}px, ${bounds.y}px)`,
          }}
          x={0}
          y={0}
          width={bounds.width}
          height={bounds.height}
        />

        {
          <>
            {/* === 4 CORNER HANDLES === */}

            {/* Top-left */}
            <rect
              className="fill-white stroke-1 stroke-blue-500"
              style={{
                cursor: "nwse-resize",
                width: HANDLE_WIDTH,
                height: HANDLE_WIDTH,
                transform: `translate(${bounds.x - HANDLE_WIDTH / 2}px, ${
                  bounds.y - HANDLE_WIDTH / 2
                }px)`,
              }}
              onPointerDown={(e) =>
                onResizeHandlePointerDown(e, Side.Top | Side.Left, bounds)
              }
            />

            {/* Top-right */}
            <rect
              className="fill-white stroke-1 stroke-blue-500"
              style={{
                cursor: "nesw-resize",
                width: HANDLE_WIDTH,
                height: HANDLE_WIDTH,
                transform: `translate(${
                  bounds.x + bounds.width - HANDLE_WIDTH / 2
                }px, ${bounds.y - HANDLE_WIDTH / 2}px)`,
              }}
              onPointerDown={(e) =>
                onResizeHandlePointerDown(e, Side.Top | Side.Right, bounds)
              }
            />

            {/* Bottom-left */}
            <rect
              className="fill-white stroke-1 stroke-blue-500"
              style={{
                cursor: "nesw-resize",
                width: HANDLE_WIDTH,
                height: HANDLE_WIDTH,
                transform: `translate(${bounds.x - HANDLE_WIDTH / 2}px, ${
                  bounds.y + bounds.height - HANDLE_WIDTH / 2
                }px)`,
              }}
              onPointerDown={(e) =>
                onResizeHandlePointerDown(e, Side.Bottom | Side.Left, bounds)
              }
            />

            {/* Bottom-right */}
            <rect
              className="fill-white stroke-1 stroke-blue-500"
              style={{
                cursor: "nwse-resize",
                width: HANDLE_WIDTH,
                height: HANDLE_WIDTH,
                transform: `translate(${
                  bounds.x + bounds.width - HANDLE_WIDTH / 2
                }px, ${bounds.y + bounds.height - HANDLE_WIDTH / 2}px)`,
              }}
              onPointerDown={(e) =>
                onResizeHandlePointerDown(e, Side.Bottom | Side.Right, bounds)
              }
            />

            {/* === 4 EDGE HANDLES === */}

            {/* Top-center */}
            <rect
              className="fill-white stroke-1 stroke-blue-500"
              style={{
                cursor: "ns-resize",
                width: HANDLE_WIDTH,
                height: HANDLE_WIDTH,
                transform: `translate(${
                  bounds.x + bounds.width / 2 - HANDLE_WIDTH / 2
                }px, ${bounds.y - HANDLE_WIDTH / 2}px)`,
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onResizeHandlePointerDown(e, Side.Top, bounds);
              }}
            />

            {/* Bottom-center */}
            <rect
              className="fill-white stroke-1 stroke-blue-500"
              style={{
                cursor: "ns-resize",
                width: HANDLE_WIDTH,
                height: HANDLE_WIDTH,
                transform: `translate(${
                  bounds.x + bounds.width / 2 - HANDLE_WIDTH / 2
                }px, ${bounds.y + bounds.height - HANDLE_WIDTH / 2}px)`,
              }}
              onPointerDown={(e) =>
                onResizeHandlePointerDown(e, Side.Bottom, bounds)
              }
            />

            {/* Middle-left */}
            <rect
              className="fill-white stroke-1 stroke-blue-500"
              style={{
                cursor: "ew-resize",
                width: HANDLE_WIDTH,
                height: HANDLE_WIDTH,
                transform: `translate(${bounds.x - HANDLE_WIDTH / 2}px, ${
                  bounds.y + bounds.height / 2 - HANDLE_WIDTH / 2
                }px)`,
              }}
              onPointerDown={(e) =>
                onResizeHandlePointerDown(e, Side.Left, bounds)
              }
            />

            {/* Middle-right */}
            <rect
              className="fill-white stroke-1 stroke-blue-500"
              style={{
                cursor: "ew-resize",
                width: HANDLE_WIDTH,
                height: HANDLE_WIDTH,
                transform: `translate(${
                  bounds.x + bounds.width - HANDLE_WIDTH / 2
                }px, ${bounds.y + bounds.height / 2 - HANDLE_WIDTH / 2}px)`,
              }}
              onPointerDown={(e) =>
                onResizeHandlePointerDown(e, Side.Right, bounds)
              }
            />
          </>
        }
      </>
    );
  }
);

SelectionBox.displayName = "SelectionBox";

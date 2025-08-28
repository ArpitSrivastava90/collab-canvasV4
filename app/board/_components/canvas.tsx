"use client";

import { nanoid } from "nanoid";
import {
  Camera,
  CanvasMode,
  Point,
  CanvasState,
  Color,
  LayerType,
  Side,
  XYWH,
  Layer,
} from "@/types/canvas";

import { useCallback, useMemo, useState, useEffect } from "react";
import Info from "./info";
import { Loading } from "./loading";
import { Participants } from "./participants";
import { Toolbar } from "./toolbar";
import { useSelf, useStorage, useMutation } from "@/liveblocks.config";
import {
  useHistory,
  useCanRedo,
  useCanUndo,
  useOthersMapped,
} from "@liveblocks/react";

import { CursorsPresence } from "./cursors-presence";
import {
  colorToCss,
  connectionIdToColor,
  findIntersectingLayersWithRectangle,
  penPointsToPathLayer,
  pointerEventToCanvasPoint,
  resizeBounds,
} from "@/lib/utils";
import { LiveList, LiveMap, LiveObject } from "@liveblocks/client";
import { LayerPreview } from "./layer-preview";
import { SelectionBox } from "./selection-box";
import { SelectionTools } from "./selection-tool";
import { Path } from "./path";
import { useDisableScrollBounce } from "@/hooks/use-disable-scroll-bounce";

const MAX_LAYERS = 100;

interface CanvasProps {
  boardId: string;
}

export const Canvas = ({ boardId }: CanvasProps) => {
  /**
   * 🔹 STORAGE & PRESENCE STATE
   */
  // All layer IDs (shared across users in real-time)
  const layerIds = useStorage((root) => root.layerIds);

  // Current pencil draft (temporary drawing state stored in presence)
  const pencilDraft = useSelf((me) => me.presence.pencilDraft);

  // Local canvas state (mode, resizing, translating, etc.)
  const [canvasState, setcanvasState] = useState<CanvasState>({
    mode: CanvasMode.None,
  });

  // Camera (used for panning the viewport)
  const [camera, setcamera] = useState<Camera>({ x: 0, y: 0 });

  // Last used color (so the next shapes reuse the same color)
  const [lastUsedColor, setlastUsedColor] = useState<Color>({
    r: 0,
    g: 0,
    b: 0,
  });

  /**
   * 🔹 USER / HISTORY STATE
   */
  const info = useSelf();
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();
  const history = useHistory();

  // Prevent scroll-bounce on macOS/iOS
  useDisableScrollBounce();

  /**
   * 🔹 MUTATIONS
   * These update shared storage & presence
   */

  // ➡️ Insert a new layer (Rectangle, Ellipse, Text, Note)
  const inserLayer = useMutation(
    (
      { storage, setMyPresence },
      layerType:
        | LayerType.Ellipse
        | LayerType.Rectangle
        | LayerType.Text
        | LayerType.Note,
      position: Point
    ) => {
      const liveLayers = storage.get("layers");

      // Guard: limit number of layers
      if (liveLayers.size >= MAX_LAYERS) return;

      const liveLayerIds = storage.get("layerIds");
      const layerId = nanoid();

      // Create a new LiveObject (shared across users)
      const layer = new LiveObject({
        type: layerType,
        x: position.x,
        y: position.y,
        height: 100,
        width: 100,
        fill: lastUsedColor,
      });

      // Push to LiveList + LiveMap
      liveLayerIds.push(layerId);
      liveLayers.set(layerId, layer);

      // Select new layer
      setMyPresence({ selection: [layerId] }, { addToHistory: true });

      // Reset state
      setcanvasState({ mode: CanvasMode.None });
    },
    [lastUsedColor]
  );

  // ➡️ Resize selected layer (dragging resize handles)
  const resizeSelectedLayer = useMutation(
    ({ storage, self }, point: Point) => {
      if (canvasState.mode !== CanvasMode.Resizing) return;

      // Calculate new bounds from drag
      const bounds = resizeBounds(
        canvasState.initialBounds,
        canvasState.corner,
        point
      );

      const liveLayers = storage.get("layers") as LiveMap<
        string,
        LiveObject<Layer>
      >;
      if (!liveLayers) return;

      const selection = self.presence.selection as string[] | undefined;
      if (!selection || selection.length === 0) return;

      const layerId = selection[0];
      const layer = liveLayers.get(layerId);

      if (layer) {
        layer.update(bounds);
      }
    },
    [canvasState]
  );

  // ➡️ Translate (move) selected layers
  const translateSelectedLayers = useMutation(
    ({ storage, self }, point: Point) => {
      if (canvasState.mode !== CanvasMode.Translating) return;

      const offset = {
        x: point.x - canvasState.current.x,
        y: point.y - canvasState.current.y,
      };

      const liveLayers = storage.get("layers") as LiveMap<
        string,
        LiveObject<Layer>
      >;
      if (!liveLayers) return;

      for (const id of (self.presence.selection as string[]) || []) {
        const layer = liveLayers.get(id);
        if (layer) {
          const oldX = layer.get("x");
          const oldY = layer.get("y");
          layer.update({ x: oldX + offset.x, y: oldY + offset.y });
        }
      }

      // Update state with latest pointer position
      setcanvasState({
        ...canvasState,
        mode: CanvasMode.Translating,
        current: point,
      });
    },
    [canvasState]
  );

  // ➡️ Deselect all layers
  const unSelectLayers = useMutation(({ self, setMyPresence }) => {
    const selection = self.presence.selection as string[] | undefined;
    if (selection && selection.length > 0) {
      setMyPresence({ selection: [] }, { addToHistory: true });
    }
  }, []);

  // ➡️ Update selection net (dragging selection box)
  const updateSelectionNet = useMutation(
    ({ storage, setMyPresence }, current: Point, origin: Point) => {
      const layers = storage.get("layers") as LiveMap<
        string,
        LiveObject<Layer>
      >;
      const layerIdsList = storage.get("layerIds") as LiveList<string>;

      setcanvasState({ mode: CanvasMode.SelectionNet, origin, current });

      const ids = findIntersectingLayersWithRectangle(
        layerIdsList?.toArray() ?? [],
        layers.toImmutable(),
        origin,
        current
      );

      setMyPresence({ selection: ids });
    },
    []
  );

  // ➡️ Start multi-selection (threshold prevents accidental drags)
  const startMultiSelection = useCallback((current: Point, origin: Point) => {
    if (Math.abs(current.x - origin.x) + Math.abs(current.y - origin.y) > 5) {
      setcanvasState({ mode: CanvasMode.SelectionNet, origin, current });
    }
  }, []);

  // ➡️ Start drawing with pencil
  const startDrawing = useMutation(
    ({ setMyPresence }, point: Point, pressure: number) => {
      setMyPresence({
        pencilDraft: [[point.x, point.y, pressure]],
        penColor: lastUsedColor,
      });
    },
    [lastUsedColor]
  );

  // ➡️ Continue drawing with pencil
  const continueDrawing = useMutation(
    ({ self, setMyPresence }, point: Point, e: React.PointerEvent) => {
      const { pencilDraft } = self.presence;

      if (
        canvasState.mode !== CanvasMode.Pencil ||
        e.buttons !== 1 ||
        pencilDraft == null
      )
        return;

      setMyPresence({
        cursor: point,
        pencilDraft:
          pencilDraft.length === 1 &&
          pencilDraft[0][0] === point.x &&
          pencilDraft[0][1] === point.y
            ? pencilDraft
            : [...pencilDraft, [point.x, point.y, e.pressure]],
      });
    },
    [canvasState.mode]
  );

  // ➡️ Insert path (finalize pencil draft into a permanent shape)
  const insertPath = useMutation(
    ({ storage, self, setMyPresence }) => {
      const liveLayers = storage.get("layers");
      const { pencilDraft } = self.presence;

      if (
        !pencilDraft ||
        pencilDraft.length < 2 ||
        liveLayers.size >= MAX_LAYERS
      ) {
        setMyPresence({ pencilDraft: null });
        return;
      }

      const id = nanoid();
      liveLayers.set(
        id,
        new LiveObject(penPointsToPathLayer(pencilDraft, lastUsedColor))
      );

      const liveLayerIds = storage.get("layerIds");
      liveLayerIds.push(id);

      setMyPresence({ pencilDraft: null });
      setcanvasState({ mode: CanvasMode.Pencil });
    },
    [lastUsedColor]
  );

  /**
   * 🔹 POINTER EVENTS
   */
  const onPointerMove = useMutation(
    ({ setMyPresence }, e: React.PointerEvent) => {
      e.preventDefault();

      const current = pointerEventToCanvasPoint(e, camera);
      if (canvasState.mode === CanvasMode.Pressing) {
        startMultiSelection(current, canvasState.origin);
      } else if (canvasState.mode === CanvasMode.SelectionNet) {
        updateSelectionNet(current, canvasState.origin);
      } else if (canvasState.mode === CanvasMode.Translating) {
        translateSelectedLayers(current);
      } else if (canvasState.mode === CanvasMode.Resizing) {
        resizeSelectedLayer(current);
      } else if (canvasState.mode === CanvasMode.Pencil) {
        continueDrawing(current, e);
      }

      // Always update cursor position
      setMyPresence({ cursor: current });
    },
    [
      canvasState,
      resizeSelectedLayer,
      camera,
      startMultiSelection,
      translateSelectedLayers,
      updateSelectionNet,
      continueDrawing,
    ]
  );

  const onPointerLeave = useMutation(({ setMyPresence }) => {
    setMyPresence({ cursor: null });
  }, []);

  // ➡️ On mouse/touch release
  const onPointerUp = useMutation(
    ({}, e) => {
      const point = pointerEventToCanvasPoint(e, camera);

      if (
        canvasState.mode === CanvasMode.None ||
        canvasState.mode === CanvasMode.Pressing
      ) {
        unSelectLayers();
        setcanvasState({ mode: CanvasMode.None });
      } else if (canvasState.mode === CanvasMode.Pencil) {
        insertPath();
      } else if (canvasState.mode === CanvasMode.Inserting) {
        inserLayer(canvasState.LayerType, point);
      } else {
        setcanvasState({ mode: CanvasMode.None });
      }

      history.resume();
    },
    [camera, canvasState, insertPath, history, inserLayer, unSelectLayers]
  );

  // ➡️ On pointer down (start drawing, pressing, etc.)
  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      const point = pointerEventToCanvasPoint(e, camera);

      if (canvasState.mode === CanvasMode.Inserting) return;

      if (canvasState.mode === CanvasMode.Pencil) {
        startDrawing(point, e.pressure);
        return;
      }

      setcanvasState({ origin: point, mode: CanvasMode.Pressing });
    },
    [camera, canvasState.mode, startDrawing]
  );

  // ➡️ Handle camera movement (panning with wheel)
  const onWheel = useCallback((e: React.WheelEvent) => {
    setcamera((camera) => ({ x: camera.x - e.deltaX, y: camera.y - e.deltaY }));
  }, []);

  // ➡️ Handle resize handles
  const onResizeHandlePointerDown = useCallback(
    (e: React.PointerEvent, corner: Side, initialBounds: XYWH) => {
      e.stopPropagation();
      e.preventDefault();
      history.pause();
      setcanvasState({ mode: CanvasMode.Resizing, initialBounds, corner });
    },
    [history]
  );

  /**
   * 🔹 SELECTION STATE (OTHER USERS)
   */
  const selections = useOthersMapped(
    (other) => other.presence.selection as string[]
  );
  const layerIdsToColorSelection = useMemo(() => {
    const map: Record<string, string> = {};
    for (const [connectionId, selection] of selections) {
      if (!selection) continue;
      for (const layerId of selection) {
        map[layerId] = connectionIdToColor(connectionId);
      }
    }
    return map;
  }, [selections]);

  //  Handle when user clicks on a layer
  const onLayerPointerDown = useMutation(
    ({ self, setMyPresence }, e: React.PointerEvent, layerId: string) => {
      if (
        canvasState.mode === CanvasMode.Pencil ||
        canvasState.mode === CanvasMode.Inserting
      ) {
        return;
      }
      history.pause();
      e.stopPropagation();

      const point = pointerEventToCanvasPoint(e, camera);
      const selection = (self.presence.selection as string[]) ?? [];

      if (!selection.includes(layerId)) {
        setMyPresence({ selection: [layerId] }, { addToHistory: true });
      }
      setcanvasState({ mode: CanvasMode.Translating, current: point });
    },
    [camera, history, canvasState.mode]
  );

  /**
   * 🔹 KEYBOARD SHORTCUTS (UNDO/REDO)
   */

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      switch (e.key) {
        case "z": {
          if (e.ctrlKey || e.metaKey) {
            if (e.shiftKey) {
              history.redo();
            } else {
              history.undo();
            }
            break;
          }
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [history]);

  /**
   * 🔹 RENDER
   */
  if (info === null) return <Loading />;

  return (
    <main className="h-screen w-full relative bg-neutral-100 touch-none">
      {/* Top Info Bar */}
      <Info boardId={boardId} />
      <Participants />

      {/* Toolbar (undo, redo, insert tools, etc.) */}
      <Toolbar
        canvasState={canvasState}
        setCanvasState={setcanvasState}
        canUndo={canUndo}
        canRedo={canRedo}
        undo={history.undo}
        redo={history.redo}
      />

      {/* Floating selection tools */}
      <SelectionTools camera={camera} setlastUsedColor={setlastUsedColor} />

      <svg
        className="h-[100vh] w-[100vw]"
        onWheel={onWheel}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onPointerUp={onPointerUp}
        onPointerDown={onPointerDown}
      >
        <g style={{ transform: `translate(${camera.x}px, ${camera.y}px)` }}>
          {/* Render all layers */}
          {layerIds?.map((layerId) => (
            <LayerPreview
              key={layerId}
              id={layerId}
              onLayerPointerDown={onLayerPointerDown}
              selectionColor={layerIdsToColorSelection[layerId]}
            />
          ))}

          {/* Selection Box */}
          <SelectionBox onResizeHandlePointerDown={onResizeHandlePointerDown} />

          {/* Selection Net (blue rectangle while dragging) */}
          {canvasState.mode === CanvasMode.SelectionNet &&
            canvasState.current && (
              <rect
                className="fill-blue-500/50 stroke-blue-500 stroke-1"
                x={Math.min(canvasState.origin.x, canvasState.current.x)}
                y={Math.min(canvasState.origin.y, canvasState.current.y)}
                width={Math.abs(canvasState.current.x - canvasState.origin.x)}
                height={Math.abs(canvasState.current.y - canvasState.origin.y)}
              />
            )}

          {/* Show other users’ cursors */}
          <CursorsPresence />

          {/* Pencil Draft Path */}
          {pencilDraft && pencilDraft.length > 0 && (
            <Path
              points={pencilDraft}
              fill={colorToCss(lastUsedColor)}
              x={0}
              y={0}
            />
          )}
        </g>
      </svg>
    </main>
  );
};

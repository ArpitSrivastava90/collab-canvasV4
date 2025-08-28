"use client";

import { useSelectionBound } from "@/hooks/use-selection-bounds";
import { useSelf, useMutation } from "@/liveblocks.config";
import { Camera, Color, Layer } from "@/types/canvas";
import { memo } from "react";
import { ColorPicker } from "./color-picker";

import { LiveMap, LiveObject } from "@liveblocks/client";
import { useDeleteLayers } from "@/hooks/use-delete-layers";
import { Hint } from "@/app/(dashboard)/_components/hint";
import { Button } from "@/components/ui/button";
import { BringToFront, SendToBack, Trash2 } from "lucide-react";

interface SelectionToolProps {
  camera: Camera;
  setlastUsedColor: (color: Color) => void;
}

export const SelectionTools = memo(
  ({ setlastUsedColor }: SelectionToolProps) => {
    const selection = useSelf((me) => me.presence.selection);
    const selectionBounds = useSelectionBound();
    const deleteLayers = useDeleteLayers();

    // To SendLayer Back
    const moveToBack = useMutation(
      ({ storage }) => {
        const liveLayerIds = storage.get("layerIds");
        if (!selection || selection.length === 0) return;

        selection.forEach((id) => {
          const index = liveLayerIds.indexOf(id);
          if (index > -1) {
            liveLayerIds.move(index, 0);
          }
        });
      },
      [selection]
    );

    // Bring selected layers to front
    const moveToFront = useMutation(
      ({ storage }) => {
        const liveLayerIds = storage.get("layerIds");
        if (!selection || selection.length === 0) return;

        selection.forEach((id) => {
          const index = liveLayerIds.indexOf(id);
          if (index > -1) {
            liveLayerIds.move(index, liveLayerIds.length - 1);
          }
        });
      },
      [selection]
    );

    // ✅ Mutation for fill color
    const setFill = useMutation(
      ({ storage }, fill: Color) => {
        const liveLayers = storage.get("layers") as LiveMap<
          string,
          LiveObject<Layer>
        >;
        if (!liveLayers || !selection?.length) return;

        setlastUsedColor(fill);
        selection.forEach((id) => {
          const layer = liveLayers.get(id);
          if (layer) {
            layer.set("fill", fill);
          }
        });
      },
      [selection, setlastUsedColor]
    );

    if (!selectionBounds) {
      return null;
    }

    const x = selectionBounds.width / 2 + selectionBounds.x;
    const y = selectionBounds.y;

    return (
      <div
        className="absolute   "
        style={{
          left: x,
          top: y - 30,
          transform: "translate(-50%, -100%)",
        }}
      >
        <div className="flex items-center gap-3 px-3 py-2 mb-4 rounded-2xl bg-white shadow-lg">
          <ColorPicker onChange={setFill} />

          {/*  Divider */}

          <div className="w-px h-6 bg-neutral-200" />

          {/* Send to back front functionality  */}

          <div className="flex flex-col gap-y-0,5">
            {/*   Send To Back*/}
            <Hint label="Send to Back">
              <Button onClick={moveToBack} variant={"board"} size={"icon"}>
                {/* <BringToFront /> */}
                <SendToBack />
              </Button>
            </Hint>

            {/* Bring to Front */}

            <Hint label="Bring to Front" side="bottom">
              <Button onClick={moveToFront} variant={"board"} size={"icon"}>
                <BringToFront />
              </Button>
            </Hint>
          </div>

          {/* Divider */}

          <div className="w-px h-6 bg-neutral-200" />

          {/*  Delete Button */}

          <Hint label="Delete">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full hover:bg-red-50 hover:text-red-500 transition"
              onClick={deleteLayers}
            >
              <Trash2 className="h-5 w-5" />
            </Button>
          </Hint>
        </div>
      </div>
    );
  }
);

SelectionTools.displayName = "SelectionTools";

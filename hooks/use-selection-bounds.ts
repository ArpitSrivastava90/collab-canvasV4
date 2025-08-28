import { shallow } from "@liveblocks/client";

import { Layer, XYWH } from "@/types/canvas";
import { useStorage, useSelf } from "@/liveblocks.config";

// Utility: find bounding box around a set of layers

const boundingBox = (layers: Layer[]): XYWH | null => {
  const first = layers[0];
  if (!first) {
    return null;
  }

  let left = first.x;
  let right = first.x + first.width;
  let top = first.y;
  let bottom = first.y + first.height;

  for (let i = 1; i < layers.length; i++) {
    const { x, y, width, height } = layers[i];

    // Update left-most edge
    if (x < left) {
      left = x;
    }

    // Update right-most edge
    if (x + width > right) {
      right = x + width;
    }

    // Update top-most edge
    if (y < top) {
      top = y;
    }

    // Update bottom-most edge
    if (y + height > bottom) {
      bottom = y + height;
    }
  }

  return {
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
  };
};

export const useSelectionBound = () => {
  // Extract the id first
  const selection = useSelf((me) => me.presence.selection);

  // Id ke basis pe Layer fetch --> Assign in as args of boundingBox [{selectedLayer1},{selectedLayer2}]
  return useStorage((root) => {
    const selectedLayers =
      selection?.map((layerId) => root.layers.get(layerId)!).filter(Boolean) ??
      [];

    return boundingBox(selectedLayers);
  }, shallow);
};

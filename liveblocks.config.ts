import {
  createClient,
  type LiveList, //
  LiveMap,
  LiveObject,
} from "@liveblocks/client";
import { createRoomContext } from "@liveblocks/react";
import { Color, Layer } from "./types/canvas";

const client = createClient({
  throttle: 20,
  authEndpoint: "/api/liveblocks-auth",
});

// Define types for presence, storage, and user meta
type Presence = {
  cursor?: { x: number; y: number } | null; // example, adjust as needed
  selection: string[];
  pencilDraft: [x: number, y: number, pressure: number][] | null;
  penColor: Color | null;
};

type Storage = {
  layers: LiveMap<string, LiveObject<Layer>>;
  layerIds: LiveList<string>;
}; // if you’re not using storage yet, keep it empty

type UserMeta = {
  id?: string;
  info?: {
    name?: string;
    picture?: string;
  };
};

// Now pass generics so hooks like useSelf are available
export const {
  useOthersMapped,
  RoomProvider,
  useOthers,
  useUpdateMyPresence,
  useStorage,
  useMutation,
  useSelf, // ✅ now available
} = createRoomContext<Presence, Storage, UserMeta>(client);

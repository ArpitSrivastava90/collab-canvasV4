import { Loader } from "lucide-react";

import { ParticipantsSkeleton } from "./participants";
import { ToolbarSkeleton } from "./toolbar";
import { InfoSkeleton } from "./info";
export const Loading = () => {
  return (
    <main className="w-full h-screen relative flex justify-center items-center bg-neutral-100 touch-none">
      <Loader className="h-6 w-6 text-muted-foreground animate-spin" />
      <InfoSkeleton />
      <ParticipantsSkeleton />
      <ToolbarSkeleton />
    </main>
  );
};

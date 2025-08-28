"use client";

import { Hint } from "@/app/(dashboard)/_components/hint";
import { Actions } from "@/components/action";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { cn } from "@/lib/utils";
import { useRenameModal } from "@/store/use-rename-modal";
import { useQuery } from "convex/react";
import { Menu } from "lucide-react";
import { Poppins } from "next/font/google";
import Image from "next/image";
import Link from "next/link";

interface InfoProps {
  boardId: string;
}

// ✅ Font at module scope
const font = Poppins({
  subsets: ["latin"],
  weight: ["600"],
});

// Vertical separator
const TabSeprator = () => (
  <div
    className="w-px h-6 bg-neutral-300 mx-2 rounded-full"
    aria-hidden="true"
  />
);

const Info = ({ boardId }: InfoProps) => {
  const data = useQuery(api.board.get, { id: boardId as Id<"boards"> });
  const { onOpen } = useRenameModal();

  if (!data) return <InfoSkeleton />;

  return (
    <div
      className={cn(
        "absolute top-2 left-2 bg-white rounded-md px-1.5 h-12 flex items-center shadow-md",
        font.className
      )}
    >
      {/* Go to boards */}
      <Hint label="Go to boards" side="bottom" sideOffset={10} asChild>
        <Button variant={"board"}>
          <Link href="/" className="flex items-center px-2 h-12 rounded-md">
            <Image
              src="/logo.png"
              alt="logo"
              width={40}
              height={40}
              className="object-contain bg-white"
            />
            <span className="font-semibold text-xl ml-2">Board</span>
          </Link>
        </Button>
      </Hint>

      <TabSeprator />

      {/* Edit board title */}
      <Hint label="Edit title" side="bottom" sideOffset={10}>
        <Button
          onClick={() => onOpen(data._id, data.title)}
          variant="board"
          className="text-base font-normal px-2"
        >
          {data.title}
        </Button>
      </Hint>

      <TabSeprator />

      {/* Actions menu */}
      <Actions id={data._id} title={data.title} side="bottom">
        <div className="mr-3 flex items-center justify-center">
          <Hint label="Main Menu" side="bottom" sideOffset={10}>
            <Button
              size={"icon"}
              variant="board"
              className="flex items-center justify-center p-2 h-full w-full"
            >
              <Menu />
            </Button>
          </Hint>
        </div>
      </Actions>
    </div>
  );
};

export default Info;

// Skeleton loader
export const InfoSkeleton = () => (
  <div className="absolute top-2 left-2 bg-white rounded-md px-1.5 h-12 flex items-center shadow-md w-[300px]" />
);

"use client";

import { Plus } from "lucide-react";
import { CreateOrganization } from "@clerk/nextjs";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
} from "@/components/ui/dialog";

export const NewButton = () => {
  return (
    <Dialog>
      {/* ✅ Removed aspect-square, using flex utilities for proper alignment */}
      <DialogTrigger asChild>
        <button
          className="w-9 h-9 bg-white/25 rounded-md flex justify-center items-center
          opacity-60 hover:opacity-100 transition-all"
        >
          <Plus className="text-white" />
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-[480px] bg-white rounded-xl p-6 shadow-lg flex flex-col items-center">
        <DialogTitle />
        <CreateOrganization />
      </DialogContent>
    </Dialog>
  );
};

"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useClerk } from "@clerk/nextjs";

export const InviteButton = () => {
  const clerk = useClerk();

  return (
    <div>
      <Button onClick={() => clerk.openOrganizationProfile()}>
        <Plus className="h-4 w-4  mr-2" />
        Invite members
      </Button>
    </div>
  );
};

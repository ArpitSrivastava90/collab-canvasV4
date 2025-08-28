"use client";

import Image from "next/image";
import empty from "../../(images)/empty.jpg";
import { useClerk } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export const EmptyOrg = () => {
  const clerk = useClerk();

  const openCreateOrg = () => {
    clerk?.openCreateOrganization?.();
  };

  return (
    <div className="h-full flex flex-col items-center pt-10 ">
      <Image src={empty} alt="logo" height={500} width={500} />
      <h2 className="text-2xl font-semibold mt-6">Welcome to Board</h2>
      <p className="mb-2 text-muted-foreground text-sm mt-2">
        Create an Organization to get started
      </p>

      <Button onClick={openCreateOrg} className="mt-4">
        Create Organization
      </Button>
    </div>
  );
};

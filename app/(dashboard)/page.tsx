"use client";
// Need to understand 

import { useOrganization } from "@clerk/nextjs";
import React, { use } from "react";
import { EmptyOrg } from "./_components/empty-org";
import { BoardList } from "./_components/boardlist";

interface DashboardProps {
  searchParams: Promise<{
    search?: string;
    favorites?: string;
  }>;
}

const Page = ({ searchParams }: DashboardProps) => {
  const { organization } = useOrganization();

  // ✅ unwrap the searchParams promise before using it
  const params = use(searchParams);

  return (
    <div className="h-[calc(100vh-77px)] p-6">
      {!organization ? (
        <EmptyOrg />
      ) : (
        <BoardList orgId={organization.id} query={params} />
      )}
    </div>
  );
};

export default Page;

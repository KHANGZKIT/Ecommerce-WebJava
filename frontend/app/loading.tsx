import React from "react";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { ProductGridSkeleton } from "@/components/ui/FeedbackStates";

export default function RootLoading() {
  return (
    <CustomerShell fullWidth>
      <div className="tg-container pt-3.5 pb-10 space-y-5 animate-pulse">
        {/* GearVN 2:1 Hero Bento Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
          <div className="lg:col-span-8 aspect-[2/1] rounded-[8px] bg-[#E5E5E5]" />
          <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-2.5">
            <div className="aspect-[2/1] rounded-[8px] bg-[#E5E5E5]" />
            <div className="aspect-[2/1] rounded-[8px] bg-[#E5E5E5]" />
          </div>
        </div>

        {/* Category Shortcut Strip Skeleton */}
        <div className="bg-white border border-[#E5E5E5] rounded-[8px] p-4 grid grid-cols-5 lg:grid-cols-11 gap-2">
          {Array.from({ length: 11 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-[8px] bg-[#F0F0F0]" />
              <div className="h-3 w-12 bg-[#EEEEEE] rounded" />
            </div>
          ))}
        </div>

        {/* Product Shelf Skeleton */}
        <div className="bg-white border border-[#E5E5E5] rounded-[8px] p-5">
          <div className="h-6 w-56 bg-[#EEEEEE] rounded mb-4" />
          <ProductGridSkeleton count={5} />
        </div>
      </div>
    </CustomerShell>
  );
}

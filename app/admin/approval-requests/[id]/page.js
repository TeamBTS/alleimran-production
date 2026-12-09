"use client";
// /approval-requests/7              -> RestaurantDetails
// /approval-requests/7?type=handler -> HandlerDetails
import { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import RestaurantDetails from "../../../src/components/admin/RestaurantDetails";
import HandlerDetails from "../../../src/components/admin/HandlerDetails";

function DetailSwitch() {
  const { id } = useParams();
  const type = useSearchParams().get("type");

  return type === "handler" ? (
    <HandlerDetails id={id} />
  ) : (
    <RestaurantDetails id={id} />
  );
}

// useSearchParams ko build ke liye Suspense ke andar hona chahiye
export default function KycDetailPage() {
  return (
    <Suspense
      fallback={<p className="text-[0.84rem] text-muted">Loading...</p>}
    >
      <DetailSwitch />
    </Suspense>
  );
}

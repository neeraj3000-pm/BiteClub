import { Suspense } from "react";
import { MapScreen } from "@/components/screens/MapScreen";
import { Skeleton } from "@/components/ui";

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <MapScreen />
    </Suspense>
  );
}

import { Suspense } from "react";
import { WalkScreen } from "@/components/screens/WalkScreen";
import { Skeleton } from "@/components/ui";

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <WalkScreen />
    </Suspense>
  );
}

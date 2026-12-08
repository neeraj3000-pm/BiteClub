import { Suspense } from "react";
import { StallScreen } from "@/components/screens/StallScreen";
import { Skeleton } from "@/components/ui";

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <StallScreen />
    </Suspense>
  );
}

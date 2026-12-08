import { Suspense } from "react";
import { CreateWalkScreen } from "@/components/screens/CreateWalkScreen";
import { Skeleton } from "@/components/ui";

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <CreateWalkScreen />
    </Suspense>
  );
}

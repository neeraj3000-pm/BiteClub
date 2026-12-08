import { Suspense } from "react";
import { MeScreen } from "@/components/screens/MeScreen";
import { Skeleton } from "@/components/ui";

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <MeScreen />
    </Suspense>
  );
}

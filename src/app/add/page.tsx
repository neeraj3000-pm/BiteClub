import { Suspense } from "react";
import { AddScreen } from "@/components/screens/AddScreen";
import { Skeleton } from "@/components/ui";

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <AddScreen />
    </Suspense>
  );
}

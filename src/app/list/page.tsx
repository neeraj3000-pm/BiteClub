import { Suspense } from "react";
import { ListScreen } from "@/components/screens/ListScreen";
import { Skeleton } from "@/components/ui";

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <ListScreen />
    </Suspense>
  );
}

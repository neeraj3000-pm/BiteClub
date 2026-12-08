import { Suspense } from "react";
import { HomeScreen } from "@/components/screens/HomeScreen";
import { Skeleton } from "@/components/ui";

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <HomeScreen />
    </Suspense>
  );
}

import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6 px-4 pt-8 sm:px-8" aria-busy="true">
      <Skeleton className="h-11 w-56" />
      <Skeleton className="h-80" />
      <Skeleton className="h-56" />
    </div>
  );
}

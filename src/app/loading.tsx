import { LoadingSkeleton } from "@/components/shared/loading-skeleton";

export default function GlobalLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <LoadingSkeleton />
    </div>
  );
}

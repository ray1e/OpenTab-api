import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

function DebtorInfoSkeleton() {
  return (
    <Card className="w-full mt-4 min-h-10">
      <CardContent className="flex items-center justify-between">
        <div className="flex flex-col items-center gap-4">
          <Skeleton className="h-5 w-28" />
        </div>
        <div className="flex flex-col gap-4">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-28" />
        </div>
      </CardContent>
    </Card>
  );
}

export default DebtorInfoSkeleton;

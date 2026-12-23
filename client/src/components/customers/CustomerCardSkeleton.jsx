import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

function CustomerCardSkeleton () {
  return (
    <Card className="w-full my-2 min-h-20">
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-5 w-2/5" />
          <Skeleton className="h-5 w-20" />
        </div>
        <Skeleton className="h-4 w-28" />
      </CardContent>
    </Card>
  );
};

export default CustomerCardSkeleton;

import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

function DebtorCardSkeleton() {
  return (
    <Card className="w-full my-2 min-h-20">
      <CardContent className="flex items-center justify-between">
        <div className="flex flex-col items-start justify-between gap-4">
          <Skeleton className="h-5 w-23" />
          <Skeleton className="h-5 w-17" />
        </div>
        <div className="flex flex-col gap-4">
           <Skeleton className="h-4 w-28" /> 
           <Skeleton className="h-4 w-20 self-center-safe" /> 
        </div>
        
      </CardContent>
    </Card>
  );
}

export default DebtorCardSkeleton;

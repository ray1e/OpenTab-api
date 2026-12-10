import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronDownIcon } from "lucide-react";

const DebtCard = () => {
  return (
    <Card className="w-full p-0 transition-transform duration-200 ease-out hover:scale-102">
      <CardContent className="p-0">
        <Collapsible>
          <CollapsibleTrigger
            render={
              <Button variant="ghost" className="w-full h-auto py-4 px-5">
                <span className="flex justify-between items-center w-full">
                  <span className="flex flex-col items-start justify-center">
                    <span className="text-lg">12th October 2026</span>
                    <span>6 items</span>
                  </span>

                  <span className="flex gap-2 items-center">
                    <span className="flex flex-col">
                      <span>Unpaid amount</span>
                      <span className="text-xl text-destructive">Ksh 5,0000</span>
                    </span>

                    <ChevronDownIcon className="group-data-panel-open/button:rotate-180" />
                  </span>
                </span>
              </Button>
            }
          />
        </Collapsible>
      </CardContent>
    </Card>
  );
};

export default DebtCard;

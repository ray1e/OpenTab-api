import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronDownIcon } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table";
import { formatDate } from "@/utils/formatDate.js";
import { formatCurrency } from "@/utils/formatCurrency.js";

import DebtItemHead from "./DebtItemHead.jsx";
import DebtItemRow from "./DebtItemRow.jsx";

const DebtCard = ({ tab, onEditItem, onPayItem }) => {
  return (
    <Card className="w-full p-0 shrink-0">
      <CardContent className="p-0">
        <Collapsible>
          <CollapsibleTrigger
            render={
              <Button
                variant="ghost"
                className="cursor-pointer w-full h-auto py-4 px-5 rounded-b-none bg-clip-border! hover:bg-accent/40 data-panel-open:bg-accent/40"
              >
                <span className="flex justify-between items-center w-full">
                  <span className="flex flex-col items-start justify-center">
                    <span className="text-sm">{formatDate(tab.dateTaken)}</span>
                    <span>
                      {tab.items.length}{" "}
                      {tab.items.length > 1 ? "items" : "item"}
                    </span>
                  </span>

                  <span className="flex gap-8 items-center">
                    <span className="flex flex-col">
                      <span>Unpaid amount</span>
                      <span className="text-base text-destructive">
                        {formatCurrency(tab.tabAmountDue)}
                      </span>
                    </span>

                    <ChevronDownIcon className="group-data-panel-open/button:rotate-180" />
                  </span>
                </span>
              </Button>
            }
          />
          <CollapsibleContent className="bg-accent/40">
            <Table className="px-7">
              <TableHeader>
                <DebtItemHead />
              </TableHeader>
              <TableBody>
                {tab?.items?.map((item) => {
                  return (
                    <DebtItemRow
                      key={item._id}
                      onEditItem={onEditItem}
                      onPayItem={onPayItem}
                      item={item}
                      tab={tab}
                    />
                  );
                })}
              </TableBody>
              <TableFooter className="bg-accent/80">
                <TableRow>
                  <TableCell colSpan={4} className="font-semibold">
                    Total
                  </TableCell>
                  <TableCell className="text-right font-semibold ">
                    {formatCurrency(tab.tabTotalAmount)}
                  </TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
};

export default DebtCard;

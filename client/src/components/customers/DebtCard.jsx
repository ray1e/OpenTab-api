import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  BanknoteX,
  Check,
  CheckCircle2,
  CheckCircleIcon,
  ChevronDownIcon,
  Ellipsis,
  ListPlus,
  Plus,
  Trash,
} from "lucide-react";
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
import { useState } from "react";
import { Checkbox } from "../ui/checkbox.jsx";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip.jsx";
import { cn } from "cn";
import { Badge } from "../ui/badge.jsx";

const DebtCard = ({ tab, onEditItem, onPayItem }) => {
  const [selectedRows, setSelectedRows] = useState(new Set([]));
  const selectAll = selectedRows.size === tab.items.length;
  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedRows(new Set(tab.items.map((item) => item._id)));
    } else {
      setSelectedRows(new Set());
    }
  };

  return (
    <Card className="w-full p-0 pr-2 shrink-0">
      <CardContent className="p-0">
        <Collapsible>
          <CollapsibleTrigger
            render={
              <Button
                variant="ghost"
                className="cursor-pointer w-full h-auto py-4 px-5 rounded-b-none bg-clip-border! hover:bg-accent/40 data-panel-open:bg-accent/40"
              >
                <span className="flex justify-between items-center w-full">
                  <span className="flex  items-center justify-center gap-5">
                    <div className="flex flex-col items-start justify-center">
                      <span className="text-sm font-semibold">
                        {formatDate(tab.dateTaken)}
                      </span>
                      <span className="font-semibold">
                        {tab.items.length}{" "}
                        {tab.items.length > 1 ? "items" : "item"}
                      </span>
                    </div>

                    {tab.tabPaid && (
                      <Badge
                        variant="outline"
                        className="text-success-foreground/80 border-0 text-sm"
                      >
                        <CheckCircleIcon />
                        fully paid
                      </Badge>
                    )}
                  </span>

                  <div></div>

                  <span className="flex gap-8 items-center">
                    <span className="flex flex-col">
                      <span>Unpaid</span>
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
            <div className="flex items-center pl-4 gap-2">
              <Checkbox
                id="select-all-checkbox"
                name="select-all-checkbox"
                checked={selectAll}
                onCheckedChange={handleSelectAll}
                className="border-primary"
              />

              <Tooltip>
                <TooltipTrigger>
                  <Button
                    variant="ghost"
                    className="hover:bg-accent/80 rounded-full size-8 p-5"
                  >
                    <Plus />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Add item</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger>
                  <Button
                    variant="ghost"
                    className={cn(
                      tab.tabPaid
                        ? "text-destructive/80 hover:text-destructive/80 hover:bg-destructive/10"
                        : "hover:bg-accent/80 hover:text-success-foreground text-success-foreground ",
                      "rounded-full size-8 p-5",
                    )}
                  >
                    {tab.tabPaid ? <BanknoteX /> : <CheckCircleIcon />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {tab.tabPaid ? (
                    <p>Mark tab as unpaid</p>
                  ) : (
                    <p>Mark tab as paid</p>
                  )}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger>
                  <Button
                    variant="ghost"
                    className="hover:bg-destructive/10 hover:text-destructive/80 text-destructive/80 rounded-full size-8 p-5"
                  >
                    <Trash />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Delete tab</p>
                </TooltipContent>
              </Tooltip>
            </div>

            <Table className="px-7">
              <TableHeader>
                <DebtItemHead
                  tab={tab}
                  onSelectAllRows={setSelectedRows}
                  selectedRows={selectedRows}
                />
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
                      onSelectRow={setSelectedRows}
                      selectedRows={selectedRows}
                    />
                  );
                })}
              </TableBody>
              <TableFooter className="bg-accent/80">
                <TableRow>
                  <TableCell></TableCell>
                  <TableCell colSpan={5} className="font-semibold">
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

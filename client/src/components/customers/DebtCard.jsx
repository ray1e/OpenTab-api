import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronDownIcon } from "lucide-react";
import { MoreHorizontalIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table";
import { formatDate } from "@/utils/formatDate.js";
import { formatCurrency } from "@/utils/formatCurrency.js";

const DebtCard = ({ tab, onClickEditItem }) => {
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
                <TableRow>
                  <TableHead className="font-semibold">Product</TableHead>
                  <TableHead className="font-semibold">Quantity</TableHead>
                  <TableHead className="font-semibold">Price</TableHead>
                  <TableHead className="font-semibold text-right">
                    Item total
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tab.items.map((item) => {
                  return (
                    <TableRow key={item._id} className="hover:bg-accent/40">
                      <TableCell className="font-medium">
                        {item.itemName}
                      </TableCell>
                      <TableCell>{item.itemQuantity}</TableCell>
                      <TableCell>{formatCurrency(item.itemPrice)}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(item.itemPrice * item.itemQuantity)}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8"
                              >
                                <MoreHorizontalIcon />
                                <span className="sr-only">Open menu</span>
                              </Button>
                            }
                          />
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => onClickEditItem?.({ item, tab })}
                            >
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-success-foreground focus:text-success-foreground ">
                              Mark as paid
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive">
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
              <TableFooter className="bg-accent/80">
                <TableRow>
                  <TableCell colSpan={3} className="font-semibold">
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

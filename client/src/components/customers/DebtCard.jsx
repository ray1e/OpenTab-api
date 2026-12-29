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
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover.jsx";
import { FieldGroup, Field, FieldLabel, FieldError } from "../ui/field.jsx";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import {
  payItemsSchema,
  unpayItemsSchema,
} from "../../../schemas/customer.schema.js";
import { zodResolver } from "@hookform/resolvers/zod";
import DatePicker from "react-datepicker";
import { useState } from "react";
import { usePayItemsMutation, useUnPayItemsMutation } from "@/openTabApi.js";
import { cn } from "cn";
import { Spinner } from "../ui/spinner.jsx";
import { toast } from "../ui/toast.jsx";
import { Badge } from "@/components/ui/badge";

const DebtCard = ({ tab, onClickEditItem, onClickPayItem }) => {
  const [payAnchor, setPayAnchor] = useState(null);
  const [activePayItemId, setActivePayItemId] = useState(null);

  const payItemForm = useForm({
    resolver: zodResolver(payItemsSchema),
    defaultValues: {
      itemIds: [],
      datePaid: new Date().toISOString(),
    },
    mode: "onSubmit",
  });

  const unPayItemsForm = useForm({
    resolver: zodResolver(unpayItemsSchema),
    defaultValues: {
      itemIds: [],
    },
    mode: "onSubmit",
  });

  const errors = payItemForm.formState.errors;

  const [payItems, { isLoading: isPayingItems }] = usePayItemsMutation();
  const [unpayItems, { isLoading: isUnpayingItems }] = useUnPayItemsMutation();

  const { append: appendPayItemForm } = useFieldArray({
    control: payItemForm.control,
    name: "itemIds",
  });

  const { append: appendUnpayItemForm } = useFieldArray({
    control: unPayItemsForm.control,
    name: "itemIds",
  });

  const onSubmitPayItems = async (payItemFormData) => {
    console.log(payItemFormData);
    await payItems({ tabId: tab._id, itemData: payItemFormData });
    payItemForm.reset();
    toast.add({
      title: "Item paid successfully",
      type: "success",
    });
  };

  const onSubmitUnpayItems = async (unpayItemFormData) => {
    console.log(unpayItemFormData);
    await unpayItems({ tabId: tab._id, itemData: unpayItemFormData });
    unPayItemsForm.reset();
    toast.add({
      title: "Item unpaid successfully",
      type: "success",
    });
  };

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
                  <TableHead className="font-semibold pr-0">Product</TableHead>
                  <TableHead></TableHead>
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
                      <TableCell className="px-0 w-fit">
                        {item.itemPaid && (
                          <Badge variant="outline" className="border border-green-500 text-green-700">
                            Paid
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>{item.itemQuantity}</TableCell>
                      <TableCell>{formatCurrency(item.itemPrice)}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(item.itemPrice * item.itemQuantity)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Popover
                          // the popover is open as long as the selected itemId is the itemId whose pay item menu was clicked
                          open={activePayItemId === item._id && !item.itemPaid}
                          onOpenChange={(open) =>
                            setActivePayItemId(open ? item._id : null)
                          }
                        >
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
                            <DropdownMenuContent
                              align="end"
                              initialFocus={true}
                            >
                              <DropdownMenuItem
                                onClick={() => onClickEditItem?.({ item, tab })}
                                className="hover:bg-accent"
                              >
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <PopoverTrigger
                                nativeButton={false}
                                render={
                                  <DropdownMenuItem
                                    className={cn(
                                      item.itemPaid
                                        ? "text-destructive focus:text-destructive focus:bg-destructive/10 hover:text-destructive hover:bg-destructive/10"
                                        : "text-success-foreground focus:text-success-foreground hover:text-success-foreground hover:bg-accent",
                                    )}
                                    onClick={async (event) => {
                                      const rect =
                                        event.currentTarget.getBoundingClientRect();
                                      setPayAnchor({
                                        getBoundingClientRect: () => rect,
                                      });

                                      if (item.itemPaid) {
                                        appendUnpayItemForm(item._id);
                                        await unPayItemsForm.handleSubmit(
                                          onSubmitUnpayItems,
                                        )();
                                      } else {
                                        appendPayItemForm(item._id);
                                      }
                                    }}
                                  >
                                    {item.itemPaid
                                      ? "Mark as unpaid"
                                      : "Mark as paid"}
                                  </DropdownMenuItem>
                                }
                              />
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                variant="destructive"
                                className="hover:text-destructive hover:bg-destructive/10"
                              >
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <PopoverContent
                            anchor={payAnchor}
                            align="start"
                            sideOffset={-80}
                          >
                            {!item.itemPaid && (
                              <form
                                id="pay-items-form"
                                onSubmit={payItemForm.handleSubmit(
                                  onSubmitPayItems,
                                )}
                              >
                                <FieldGroup>
                                  <Controller
                                    name="datePaid"
                                    control={payItemForm.control}
                                    render={({ field, fieldState }) => (
                                      <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor="date-paid">
                                          Date paid
                                        </FieldLabel>
                                        <span>
                                          Select when the debt was paid
                                        </span>
                                        <DatePicker
                                          preventOpenOnFocus
                                          placeholderText="Select date"
                                          showIcon
                                          toggleCalendarOnIconClick
                                          // convert date to date object
                                          selected={
                                            field.value
                                              ? new Date(field.value)
                                              : null
                                          }
                                          //convert date back to ISO string
                                          onChange={(date) => {
                                            field.onChange(
                                              date ? date.toISOString() : "",
                                            );
                                          }}
                                          dateFormat="yyyy-MM-dd h:mm aa"
                                          className="border border-border rounded-lg"
                                          maxDate={new Date()}
                                          showYearDropdown
                                          scrollableYearDropdown
                                          showTimeInput
                                          timeInputLabel="Time:"
                                        />
                                        {errors.dateTaken && (
                                          <FieldError>
                                            Enter a valid date
                                          </FieldError>
                                        )}
                                      </Field>
                                    )}
                                  />
                                </FieldGroup>
                              </form>
                            )}

                            {!item.itemPaid && (
                              <div className="flex gap-2 justify-end">
                                <Button
                                  variant="outline"
                                  type="button"
                                  onClick={() => setActivePayItemId(null)}
                                >
                                  Cancel
                                </Button>
                                {!item.itemPaid && (
                                  <Button
                                    type="submit"
                                    form="pay-items-form"
                                    disabled={isPayingItems}
                                  >
                                    {isPayingItems ? (
                                      <>
                                        <Spinner />
                                        Paying item
                                      </>
                                    ) : (
                                      "Mark paid"
                                    )}
                                  </Button>
                                )}
                              </div>
                            )}
                          </PopoverContent>
                        </Popover>
                      </TableCell>
                    </TableRow>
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

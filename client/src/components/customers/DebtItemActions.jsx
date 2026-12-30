import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "../ui/dropdown-menu.jsx";
import { Button } from "../ui/button.jsx";
import { MoreHorizontalIcon } from "lucide-react";
import { cn } from "cn";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { unpayItemsSchema } from "../../../schemas/customer.schema.js";
import { useUnPayItemsMutation, useDeleteItemMutation } from "@/openTabApi.js";
import { toast } from "../ui/toast.jsx";
import { useState } from "react";
import PayItemPopover from "./PayItemPopover.jsx";

function DebtItemActions({ tab, item, onEditItem, onPayItem }) {
  const [activePayItemId, setActivePayItemId] = useState(item?._id ?? null);
  const [payAnchor, setPayAnchor] = useState(null);
  const [unpayItems, { isLoading: isUnpayingItems }] = useUnPayItemsMutation();
  const [deleteItem, { isLoading: isDeletingItem }] = useDeleteItemMutation();
  const [payItemPopoverOpen, setPayItemPopoverOpen] = useState(false);

  const onDeleteItem = async (itemId) => {
    await deleteItem({ tabId: tab._id, itemId });
    setActivePayItemId(null);
    toast.add({
      title: "Item deleted successfully",
      type: "success",
    });
  };

  const unPayItemsForm = useForm({
    resolver: zodResolver(unpayItemsSchema),
    defaultValues: {
      itemIds: activePayItemId ? [activePayItemId] : [],
    },
    mode: "onSubmit",
  });
  const onSubmitUnpayItems = async (unpayItemFormData) => {
    await unpayItems({
      tabId: tab._id,
      itemData: {
        ...unpayItemFormData,
        itemIds: activePayItemId ? [activePayItemId] : [],
      },
    }).unwrap();
    unPayItemsForm.reset();
    toast.add({
      title: "Item unpaid successfully",
      type: "success",
    });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon" className="size-8">
              <MoreHorizontalIcon />
              <span className="sr-only">Open menu</span>
            </Button>
          }
        />
        <DropdownMenuContent align="end" initialFocus={true}>
          <DropdownMenuItem
            onClick={() => onEditItem?.({ item, tab })}
            className="hover:bg-accent"
          >
            Edit
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            className={cn(
              item?.itemPaid
                ? "text-destructive focus:text-destructive focus:bg-destructive/10 hover:text-destructive hover:bg-destructive/10"
                : "text-success-foreground focus:text-success-foreground hover:text-success-foreground hover:bg-accent",
            )}
            onClick={async (event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              setPayAnchor({
                getBoundingClientRect: () => rect,
              });
              setActivePayItemId(item._id);

              if (item?.itemPaid) {
                unPayItemsForm.setValue(
                  "itemIds",
                  activePayItemId ? [activePayItemId] : [],
                );
                await unPayItemsForm.handleSubmit(onSubmitUnpayItems)();
              } else {
                setPayItemPopoverOpen(true);
                onPayItem?.({ item, tab });
              }
            }}
          >
            {item?.itemPaid ? "Mark as unpaid" : "Mark as paid"}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            variant="destructive"
            className="hover:text-destructive hover:bg-destructive/10"
            onClick={() => {
              onDeleteItem(item._id);
            }}
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <PayItemPopover
        tab={tab}
        item={item}
        payAnchor={payAnchor}
        payItemPopoverOpen={payItemPopoverOpen}
        setPayItemPopoverOpen={setPayItemPopoverOpen}
        setActivePayItemId={setActivePayItemId}
        activePayItemId={activePayItemId}
      />
    </>
  );
}

export default DebtItemActions;

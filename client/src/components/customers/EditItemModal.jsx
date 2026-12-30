import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { updateItemSchema } from "../../../schemas/customer.schema.js";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldSet,
  FieldLegend,
  FieldError,
} from "../ui/field.jsx";
import { useUpdateItemMutation } from "@/openTabApi.js";
import { toast } from "../ui/toast.jsx";
import { Spinner } from "../ui/spinner.jsx";

function EditItemModal({
  open,
  onOpenChange,
  selectedItem,
  selectedTab,
  onClose,
}) {
  const updateItemForm = useForm({
    resolver: zodResolver(updateItemSchema),
    defaultValues: {
      itemName: selectedItem.itemName,
      itemPrice: selectedItem.itemPrice,
      itemQuantity: selectedItem.itemQuantity,
    },
    mode: "onSubmit",
  });

  const [updateItem, { isLoading: isUpdatingItem }] = useUpdateItemMutation();

  const { dirtyFields, isDirty } = updateItemForm.formState;

  const formErrors = updateItemForm.formState.errors;
  

  const onSubmit = async (formData) => {
    //checks for fields that have changed
    const changedFields = Object.keys(dirtyFields).reduce(
      (changes, fieldName) => {
        if (dirtyFields[fieldName]) {
          changes[fieldName] = formData[fieldName];
          return changes;
        }
      },
      {},
    );

    // stop submisison if no fields have changed
    if (Object.keys(changedFields).length === 0) {
      onClose();
      return;
    }

    await updateItem({
      tabId: selectedTab._id,
      itemId: selectedItem._id,
      itemData: changedFields,
    });
    console.log(changedFields);
    onClose();

    toast.add({
      title: "Item updated successfully",
      type: "success",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <form
        id="update-item-form"
        onSubmit={updateItemForm.handleSubmit(onSubmit)}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Update Item</DialogTitle>
            <DialogDescription>
              Make changes to an item here. Click save when you are done.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Controller
              name="itemName"
              control={updateItemForm.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <div className="flex justify-between">
                    <FieldLabel htmlFor="item-name">Item Name</FieldLabel>
                  </div>

                  <Input
                    {...field}
                    id="item-name"
                    aria-invalid={fieldState.invalid}
                  />

                  {formErrors.itemName && (
                    <FieldError>Enter a valid item name</FieldError>
                  )}
                </Field>
              )}
            />

            <div className="flex gap-2">
              <Controller
                name="itemQuantity"
                control={updateItemForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <div className="flex justify-between">
                      <FieldLabel htmlFor="item-name">Item Quantity</FieldLabel>
                    </div>

                    <Input
                      {...field}
                      id="item-quantity"
                      aria-invalid={fieldState.invalid}
                      min="0"
                      type="number"
                    />
                  </Field>
                )}
              />

              <Controller
                name="itemPrice"
                control={updateItemForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <div className="flex justify-between">
                      <FieldLabel htmlFor="item-price">Item Price</FieldLabel>
                    </div>

                    <Input
                      {...field}
                      id="item-price"
                      aria-invalid={fieldState.invalid}
                      min="0"
                      type="number"
                    />
                  </Field>
                )}
              />
            </div>
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <Button
              type="submit"
              form="update-item-form"
              disabled={isUpdatingItem || !isDirty}
            >
              {isUpdatingItem ? (
                <>
                  <Spinner /> Updating
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}

export default EditItemModal;

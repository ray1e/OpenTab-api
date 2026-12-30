import { Popover, PopoverContent } from "../ui/popover.jsx";
import { FieldGroup, Field, FieldLabel, FieldError } from "../ui/field.jsx";
import DatePicker from "react-datepicker";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "../ui/toast.jsx";
import { payItemsSchema } from "../../../schemas/customer.schema.js";
import { usePayItemsMutation } from "@/openTabApi.js";
import { Button } from "../ui/button.jsx";
import { Spinner } from "../ui/spinner.jsx";

function PayItemPopover({
  item,
  tab,
  payAnchor,
  payItemPopoverOpen,
  setPayItemPopoverOpen,
  setActivePayItemId,
  activePayItemId,
}) {
  const payItemForm = useForm({
    resolver: zodResolver(payItemsSchema),
    defaultValues: {
      itemIds: activePayItemId ? [activePayItemId] : [],
      datePaid: new Date().toISOString(),
    },
    mode: "onSubmit",
  });

  const [payItems, { isLoading: isPayingItems }] = usePayItemsMutation();
  const onSubmitPayItems = async (payItemFormData) => {
    await payItems({
      tabId: tab._id,
      itemData: {
        ...payItemFormData,
        itemIds: activePayItemId ? [activePayItemId] : [],
      },
    }).unwrap();
    payItemForm.reset();
    toast.add({
      title: "Item paid successfully",
      type: "success",
    });
  };
  const errors = payItemForm.formState.errors;

  return (
    <Popover
      open={payItemPopoverOpen}
      onOpenChange={(open) => {
        setPayItemPopoverOpen(open);
      }}
    >
      <PopoverContent anchor={payAnchor} align="start" sideOffset={-80}>
        {!item?.itemPaid && (
          <form
            id="pay-items-form"
            onSubmit={payItemForm.handleSubmit(onSubmitPayItems)}
          >
            <FieldGroup>
              <Controller
                name="datePaid"
                control={payItemForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="date-paid">Date paid</FieldLabel>
                    <span>Select when the debt was paid</span>
                    <DatePicker
                      preventOpenOnFocus
                      placeholderText="Select date"
                      showIcon
                      toggleCalendarOnIconClick
                      // convert date to date object
                      selected={field.value ? new Date(field.value) : null}
                      //convert date back to ISO string
                      onChange={(date) => {
                        field.onChange(date ? date.toISOString() : "");
                      }}
                      dateFormat="yyyy-MM-dd h:mm aa"
                      className="border border-border rounded-lg"
                      maxDate={new Date()}
                      showYearDropdown
                      scrollableYearDropdown
                      showTimeInput
                      timeInputLabel="Time:"
                    />
                    {errors.datePaid && (
                      <FieldError>Enter a valid date</FieldError>
                    )}
                  </Field>
                )}
              />
            </FieldGroup>
          </form>
        )}
        {!item?.itemPaid && (
          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              type="button"
              onClick={() => {
                setActivePayItemId(null);
                setPayItemPopoverOpen(false);
                payItemForm.reset();
              }}
            >
              Cancel
            </Button>
            {!item?.itemPaid && (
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
  );
}

export default PayItemPopover;

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog.jsx";
import { FieldGroup, Field, FieldLabel, FieldError } from "../ui/field.jsx";
import DatePicker from "react-datepicker";
import { Controller, useForm } from "react-hook-form";
import { payItemsSchema } from "../../../schemas/customer.schema.js";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { Button } from "../ui/button.jsx";

function PayItemModal({ open, onOpenChange, onClose }) {
  const payItemForm = useForm({
    resolver: zodResolver(payItemsSchema),
    defaultValues: {
      itemIds: [],
      datePaid: new Date().toISOString(),
    },
    mode: "onSubmit",
  });

  const errors = payItemForm.formState.errors;
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverContent className="w-80">
        <FieldGroup>
          <Controller
            name="datePaid"
            control={payItemForm.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="date-paid">Date paid</FieldLabel>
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
                {errors.dateTaken && (
                  <FieldError>Enter a valid date</FieldError>
                )}
              </Field>
            )}
          />
        </FieldGroup>
      </PopoverContent>
    </Popover>
  );
}

export default PayItemModal;

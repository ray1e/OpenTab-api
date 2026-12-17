import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "../ui/card.jsx";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldSet,
  FieldLegend,
  FieldSeparator,
} from "../ui/field.jsx";
import { Input } from "../ui/input.jsx";
import { Button } from "../ui/button.jsx";
import { addNewCustomerSchema } from "../../../schemas/customer.schema.js";
import DatePicker from "react-datepicker";
import { useWatch } from "react-hook-form";
import { addItemSchema } from "../../../schemas/customer.schema.js";

const AddCustomerModal = ({onCancel}) => {
  const addCustomerForm = useForm({
    resolver: zodResolver(addNewCustomerSchema),
    defaultValues: {
      name: "",
      phoneNumber: null,
      dateTaken: "",
      itemName: "",
      itemQuantity: "",
      itemPrice: "",
    },
    mode: "onChange",
  });

  const [itemName, itemPrice, itemQuantity] = useWatch({
    control: addCustomerForm.control,
    name: ["itemName", "itemPrice", "itemQuantity"],
  });

  const isItemValid = addItemSchema.safeParse({
    itemName,
    itemPrice,
    itemQuantity,
  }).success;

  const onSubmit = (data) => console.log(data);
  return (
    <Card className="md:w-1/3 md:h-2/3 w-4/5 h-3/5 min-h-0 bg-popover shadow-xl ring-1 ring-border">
      <CardHeader className="items-center justify-center ">
        <CardTitle className="font-bold">New Customer</CardTitle>
      </CardHeader>
      <CardContent className="overflow-y-auto flex-1">
        <form
          id="add-new-customer"
          onSubmit={addCustomerForm.handleSubmit(onSubmit)}
        >
          <FieldGroup>
            <FieldSet>
              <FieldLegend>Customer Details</FieldLegend>
              <FieldGroup>
                <Controller
                  name="name"
                  control={addCustomerForm.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="customer-name">
                        Customer Name
                      </FieldLabel>
                      <Input
                        {...field}
                        id="customer-name"
                        aria-invalid={fieldState.invalid}
                        placeholder=""
                        autoComplete="off"
                      />
                    </Field>
                  )}
                />
                <Controller
                  name="phoneNumber"
                  control={addCustomerForm.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="phone-number">
                        Phone Number
                      </FieldLabel>
                      <Input
                        {...field}
                        id="phone-number"
                        aria-invalid={fieldState.invalid}
                        placeholder=""
                        autoComplete="off"
                      />
                    </Field>
                  )}
                />
              </FieldGroup>
            </FieldSet>
            <FieldSeparator />
            <FieldSet>
              <FieldLegend>Debt Details</FieldLegend>
              <FieldGroup>
                <Controller
                  name="dateTaken"
                  control={addCustomerForm.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="date-taken">DateTaken</FieldLabel>
                      <DatePicker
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
                        placeholderText="Select date"
                        maxDate={new Date()}
                      />
                    </Field>
                  )}
                />
                <div>
                  <Controller
                    name="itemName"
                    control={addCustomerForm.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="item-name">Item Name</FieldLabel>
                        <Input
                          {...field}
                          id="item-name"
                          aria-invalid={fieldState.invalid}
                          placeholder=""
                          autoComplete="off"
                        />
                      </Field>
                    )}
                  />
                  <div className="flex gap-2">
                    <Controller
                      name="itemQuantity"
                      control={addCustomerForm.control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor="item-quantity">
                            Item Quantity
                          </FieldLabel>
                          <Input
                            {...field}
                            id="item-quantity"
                            aria-invalid={fieldState.invalid}
                            placeholder=""
                            autoComplete="off"
                          />
                        </Field>
                      )}
                    />
                    <Controller
                      name="itemPrice"
                      control={addCustomerForm.control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor="item-price">
                            Item Price
                          </FieldLabel>
                          <Input
                            {...field}
                            id="item-price"
                            aria-invalid={fieldState.invalid}
                            placeholder=""
                            autoComplete="off"
                          />
                        </Field>
                      )}
                    />
                  </div>

                  <div className="pt-3">
                    {
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={!isItemValid}
                        className={`${isItemValid ? "cursor-pointer" : "cursor-not-allowed"}`}
                      >
                        add item
                      </Button>
                    }
                  </div>
                </div>
              </FieldGroup>
            </FieldSet>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="bg-muted/50">
        <Field orientation="horizontal" className="justify-end">
          <Button
            className="rounded-lg"
            type="button"
            variant="outline"
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button type="submit" form="add-new-customer">
            Submit
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
};

export default AddCustomerModal;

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
//import "react-datepicker/dist/react-datepicker.css";

const AddCustomerModal = () => {
  const addCustomerForm = useForm({
    resolver: zodResolver(addNewCustomerSchema),
    defaultValues: {
      name: "",
      phoneNumber: "",
      dateTaken: "",
    },
  });

  const onSubmit = (data) => console.log(data);
  return (
    <Card className="w-1/3 h-fit bg-popover shadow-xl ring-1 ring-border">
      <CardHeader className="items-center justify-center ">
        <CardTitle className="font-bold">New Customer</CardTitle>
      </CardHeader>
      <CardContent>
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
                        selected={field.value}
                        onChange={field.onChange}
                      />
                    </Field>
                  )}
                />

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
                        <FieldLabel htmlFor="item-price">Item Price</FieldLabel>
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
            onClick={() => addCustomerForm.reset()}
          >
            Reset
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

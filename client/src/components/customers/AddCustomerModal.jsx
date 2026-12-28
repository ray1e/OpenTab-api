import { Controller, useForm, useFieldArray } from "react-hook-form";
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
  FieldError,
} from "../ui/field.jsx";
import { Input } from "../ui/input.jsx";
import { Button } from "../ui/button.jsx";
import { addNewCustomerSchema } from "../../../schemas/customer.schema.js";
import DatePicker from "react-datepicker";
import { Trash, Plus } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { X } from "lucide-react";
import { useAddDebtorMutation } from "@/openTabApi.js";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";

const AddCustomerModal = ({ onClose, onDebtorCreated }) => {
  const addCustomerForm = useForm({
    resolver: zodResolver(addNewCustomerSchema),
    defaultValues: {
      name: "",
      phoneNumber: "",
      dateTaken: new Date().toISOString(),
      items: [{ itemName: "", itemQuantity: 1, itemPrice: 1 }],
    },
    mode: "onSubmit",
  });

  const formValues = addCustomerForm.getValues();
  console.log("values", addCustomerForm.getValues());

  const errors = addCustomerForm.formState.errors;
  console.log("errors", errors);

  const { fields, append, remove } = useFieldArray({
    name: "items",
    control: addCustomerForm.control,
  });

  const [addDebtor, { isLoading: isAddingDebtor }] = useAddDebtorMutation();

  //add debtor, reset form and set selectedCustomerId to the created debtor
  const onSubmit = async (formData) => {
    const response = await addDebtor(formData).unwrap();
    const newDebtorId = response.debtor._id;
    addCustomerForm.reset();
    onDebtorCreated(newDebtorId);
    toast.add({
      type: "success",
      description: "Debtor has been created.",
    });
    onClose();
  };

  return (
    <Card className="md:w-1/3 md:h-2/3 w-4/5 h-3/5 min-h-0 bg-popover shadow-xl ring-1 ring-border">
      <CardHeader className="relative flex items-center justify-center">
        <CardTitle className="font-bold">New Customer</CardTitle>
        <Button
          variant="ghost"
          type="button"
          className="absolute right-4 top-1/2 -translate-y-1/2 hover:bg-destructive/10 rounded-full"
          onClick={onClose}
        >
          <X />
        </Button>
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
                        value={field.value}
                      />
                      {errors.name && (
                        <FieldError>Enter a valid name</FieldError>
                      )}
                    </Field>
                  )}
                />
                <Controller
                  name="phoneNumber"
                  control={addCustomerForm.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="phone-number">
                        Phone Number (optional)
                      </FieldLabel>
                      <Input
                        {...field}
                        id="phone-number"
                        aria-invalid={fieldState.invalid}
                        placeholder=""
                        autoComplete="off"
                        value={field.value}
                      />
                      {errors.phoneNumber && (
                        <FieldError>Enter a valid phone number</FieldError>
                      )}
                    </Field>
                  )}
                />
              </FieldGroup>
            </FieldSet>
            <FieldSeparator />
            <FieldSet>
              <FieldLegend>Debt Details</FieldLegend>
              <FieldGroup className="gap-2">
                <Controller
                  name="dateTaken"
                  control={addCustomerForm.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="date-taken">DateTaken</FieldLabel>
                      <DatePicker
                        placeholderText="Select date"
                        showIcon
                        toggleCalendarOnIconClick
                        // convert date to date object
                        selected={field.value ? new Date(field.value) : null}
                        //convert date back to ISO string
                        onChange={(date) => {
                          console.log("date", date);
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

                {fields.map((field, index) => {
                  return (
                    <FieldSet key={field.id} className="mb-2">
                      <FieldLegend className="mb-0 flex items-center justify-between w-full">
                        <span className="text-sm font-bold">
                          item {index + 1}
                        </span>
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <Button
                                variant="ghost"
                                type="button"
                                className="hover:bg-destructive/10 rounded-full"
                                disabled={formValues.items.length <= 1}
                                onClick={() => {
                                  remove(index);
                                }}
                              >
                                <Trash className="text-destructive" />
                              </Button>
                            }
                          />
                          <TooltipContent>
                            <p>Remove item</p>
                          </TooltipContent>
                        </Tooltip>
                      </FieldLegend>
                      <FieldGroup>
                        <div>
                          <Controller
                            name={`items.${index}.itemName`}
                            control={addCustomerForm.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <div className="flex justify-between">
                                  <FieldLabel htmlFor="item-name">
                                    Item Name
                                  </FieldLabel>
                                </div>

                                <Input
                                  {...field}
                                  id="item-name"
                                  aria-invalid={fieldState.invalid}
                                  placeholder=""
                                  autoComplete="off"
                                  value={field.value}
                                />

                                {errors?.items?.[index]?.itemName && (
                                  <FieldError>
                                    Enter a valid item name
                                  </FieldError>
                                )}
                              </Field>
                            )}
                          />
                        </div>

                        <div className="flex gap-2">
                          <Controller
                            name={`items.${index}.itemQuantity`}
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
                                  type="number"
                                  value={field.value}
                                  min="0"
                                />
                                {errors?.items?.[index]?.itemQuantity && (
                                  <FieldError>
                                    Enter a valid item quantity
                                  </FieldError>
                                )}
                              </Field>
                            )}
                          />
                          <Controller
                            name={`items.${index}.itemPrice`}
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
                                  type="number"
                                  value={field.value}
                                  min="0"
                                />
                                {errors?.items?.[index]?.itemPrice && (
                                  <FieldError>
                                    Enter a valid item price
                                  </FieldError>
                                )}
                              </Field>
                            )}
                          />
                        </div>
                      </FieldGroup>
                    </FieldSet>
                  );
                })}

                {
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() =>
                      append({
                        itemName: "",
                        itemQuantity: 1,
                        itemPrice: 1,
                      })
                    }
                    className="w-fit gap-1"
                  >
                    <Plus />
                    add item
                  </Button>
                }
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
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button type="submit" form="add-new-customer">
            {isAddingDebtor ? (
              <>
                <Spinner data-icon="inline-start" /> Creating
              </>
            ) : (
              "Create"
            )}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
};

export default AddCustomerModal;

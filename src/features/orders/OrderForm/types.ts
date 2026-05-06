export interface OrderFormValues {
  name: string;
  quantity: string;
  cost: string;
  counterpartyId: string;
}

export interface OrderFormProps {
  onSubmitSuccess: (values: OrderFormValues) => void;
}

export type OrderFormFieldKey = keyof OrderFormValues;

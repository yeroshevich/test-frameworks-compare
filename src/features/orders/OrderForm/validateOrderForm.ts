import { COUNTERPARTY_OPTIONS } from '../../../shared/orders/constants';
import type { OrderFormFieldKey, OrderFormValues } from './types';

const MIN_TRIMMED_NAME_LENGTH = 1;

const MIN_QUANTITY_INCLUSIVE = 1;

const MIN_COST_EXCLUSIVE = 0;

export interface OrderFormValidationResult {
  isValid: boolean;
  errors: Partial<Record<OrderFormFieldKey, string>>;
}

function isCounterpartyIdValid(counterpartyId: string): boolean {
  return COUNTERPARTY_OPTIONS.some((option) => option.id === counterpartyId);
}

function parseQuantity(value: string): number | null {
  const trimmed = value.trim();
  const parsed = Number.parseFloat(trimmed);
  if (Number.isNaN(parsed) || !Number.isInteger(parsed)) {
    return null;
  }
  return parsed;
}

function parseCost(value: string): number | null {
  const normalized = value.replace(',', '.');
  const parsed = Number.parseFloat(normalized);
  if (Number.isNaN(parsed)) {
    return null;
  }
  return parsed;
}

export function validateOrderForm(values: OrderFormValues): OrderFormValidationResult {
  const errors: Partial<Record<OrderFormFieldKey, string>> = {};

  if (values.name.trim().length < MIN_TRIMMED_NAME_LENGTH) {
    errors.name = 'Укажите наименование.';
  }

  const quantity = parseQuantity(values.quantity);
  if (quantity === null || quantity < MIN_QUANTITY_INCLUSIVE) {
    errors.quantity = 'Количество должно быть целым числом не меньше 1.';
  }

  const cost = parseCost(values.cost);
  if (cost === null || cost <= MIN_COST_EXCLUSIVE) {
    errors.cost = 'Стоимость должна быть положительным числом.';
  }

  if (!isCounterpartyIdValid(values.counterpartyId)) {
    errors.counterpartyId = 'Выберите контрагента из списка.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

import { useState, type FormEvent } from 'react';
import { COUNTERPARTY_OPTIONS } from '../../../shared/orders/constants';
import {
  COST_FIELD_LABEL,
  COUNTERPARTY_FIELD_LABEL,
  COUNTERPARTY_PLACEHOLDER,
  NAME_FIELD_LABEL,
  QUANTITY_FIELD_LABEL,
  SUBMIT_ORDER_BUTTON_LABEL,
} from './constants';
import styles from './OrderForm.module.scss';
import type { OrderFormProps, OrderFormValues } from './types';
import { validateOrderForm } from './validateOrderForm';

const INITIAL_VALUES: OrderFormValues = {
  name: '',
  quantity: '',
  cost: '',
  counterpartyId: '',
};

export function OrderForm({ onSubmitSuccess }: OrderFormProps) {
  const [values, setValues] = useState<OrderFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<Partial<Record<keyof OrderFormValues, string>>>(
    {},
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateOrderForm(values);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    onSubmitSuccess(values);
  }

  return (
    <form className={styles.orderForm} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="order-name">
          {NAME_FIELD_LABEL}
        </label>
        <input
          id="order-name"
          name="name"
          className={styles.input}
          type="text"
          value={values.name}
          onChange={(event) =>
            setValues((previous) => ({ ...previous, name: event.target.value }))
          }
        />
        {errors.name ? (
          <span className={styles.fieldError} role="alert">
            {errors.name}
          </span>
        ) : null}
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="order-quantity">
          {QUANTITY_FIELD_LABEL}
        </label>
        <input
          id="order-quantity"
          name="quantity"
          className={styles.input}
          type="text"
          inputMode="numeric"
          value={values.quantity}
          onChange={(event) =>
            setValues((previous) => ({
              ...previous,
              quantity: event.target.value,
            }))
          }
        />
        {errors.quantity ? (
          <span className={styles.fieldError} role="alert">
            {errors.quantity}
          </span>
        ) : null}
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="order-cost">
          {COST_FIELD_LABEL}
        </label>
        <input
          id="order-cost"
          name="cost"
          className={styles.input}
          type="text"
          inputMode="decimal"
          value={values.cost}
          onChange={(event) =>
            setValues((previous) => ({ ...previous, cost: event.target.value }))
          }
        />
        {errors.cost ? (
          <span className={styles.fieldError} role="alert">
            {errors.cost}
          </span>
        ) : null}
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="order-counterparty">
          {COUNTERPARTY_FIELD_LABEL}
        </label>
        <select
          id="order-counterparty"
          name="counterpartyId"
          className={styles.select}
          value={values.counterpartyId}
          onChange={(event) =>
            setValues((previous) => ({
              ...previous,
              counterpartyId: event.target.value,
            }))
          }
        >
          <option value="">{COUNTERPARTY_PLACEHOLDER}</option>
          {COUNTERPARTY_OPTIONS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
        {errors.counterpartyId ? (
          <span className={styles.fieldError} role="alert">
            {errors.counterpartyId}
          </span>
        ) : null}
      </div>
      <button className={styles.submit} type="submit">
        {SUBMIT_ORDER_BUTTON_LABEL}
      </button>
    </form>
  );
}

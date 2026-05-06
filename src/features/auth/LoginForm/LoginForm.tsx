import { useState, type FormEvent } from 'react';
import {
  INVALID_CREDENTIALS_MESSAGE,
  LOGIN_FIELD_LABEL,
  PASSWORD_FIELD_LABEL,
  SUBMIT_BUTTON_LABEL,
} from './constants';
import styles from './LoginForm.module.scss';
import type { LoginFormProps, LoginFormValues } from './types';

const INITIAL_VALUES: LoginFormValues = {
  login: '',
  password: '',
};

export function LoginForm({ onSubmit }: LoginFormProps) {
  const [values, setValues] = useState<LoginFormValues>(INITIAL_VALUES);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const isAccepted = onSubmit(values);
    if (!isAccepted) {
      setErrorMessage(INVALID_CREDENTIALS_MESSAGE);
      return;
    }
    setErrorMessage(null);
  }

  return (
    <form className={styles.loginForm} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="login">
          {LOGIN_FIELD_LABEL}
        </label>
        <input
          id="login"
          name="login"
          className={styles.input}
          type="text"
          autoComplete="username"
          value={values.login}
          onChange={(event) =>
            setValues((previous) => ({
              ...previous,
              login: event.target.value,
            }))
          }
        />
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="password">
          {PASSWORD_FIELD_LABEL}
        </label>
        <input
          id="password"
          name="password"
          className={styles.input}
          type="password"
          autoComplete="current-password"
          value={values.password}
          onChange={(event) =>
            setValues((previous) => ({
              ...previous,
              password: event.target.value,
            }))
          }
        />
      </div>
      {errorMessage ? (
        <p className={styles.error} role="alert">
          {errorMessage}
        </p>
      ) : null}
      <button className={styles.submit} type="submit">
        {SUBMIT_BUTTON_LABEL}
      </button>
    </form>
  );
}

export interface LoginFormValues {
  login: string;
  password: string;
}

export interface LoginFormProps {
  onSubmit: (values: LoginFormValues) => boolean;
}

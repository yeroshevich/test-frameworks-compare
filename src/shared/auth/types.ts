export interface AuthContextValue {
  isAuthenticated: boolean;
  signIn: (login: string, password: string) => boolean;
  signOut: () => void;
}

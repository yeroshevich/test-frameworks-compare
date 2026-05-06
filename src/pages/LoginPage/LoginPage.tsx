import { useNavigate } from 'react-router-dom';
import { LoginForm } from '../../features/auth/LoginForm/LoginForm';
import { useAuth } from '../../shared/auth/useAuth';
import { PAGE_DESCRIPTION, PAGE_TITLE } from './constants';
import styles from './LoginPage.module.scss';

export function LoginPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();

  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="login-title">
        <h1 id="login-title" className={styles.title}>
          {PAGE_TITLE}
        </h1>
        <p className={styles.description}>{PAGE_DESCRIPTION}</p>
        <LoginForm
          onSubmit={(values) => {
            const isAccepted = signIn(values.login, values.password);
            if (isAccepted) {
              navigate('/app', { replace: true });
            }
            return isAccepted;
          }}
        />
      </section>
    </main>
  );
}

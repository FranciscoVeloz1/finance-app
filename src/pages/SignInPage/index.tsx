import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { Notice } from '../../components/Notice';
import { Panel } from '../../components/Panel';
import { useSession } from '../../hooks/useSession';
import { signInFormSchema } from '../../types/auth';
import { describeSignInError } from '../../utils/describeSignInError';
import styles from './SignInPage.module.css';

export function SignInPage() {
  const { status, signIn } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (status === 'authenticated') {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    const parsed = signInFormSchema.safeParse({ email, password });

    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? 'Check your email and password.');

      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await signIn(parsed.data.email, parsed.data.password);
    } catch (error: unknown) {
      setErrorMessage(describeSignInError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.band}>
        <span className={styles.brand}>Finance</span>
      </header>

      <main className={styles.main}>
        <Panel id="sign-in" title="Sign in" level={1}>
          <p className={styles.hint}>Use the account your administrator created for you.</p>
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <Field id="sign-in-email" label="Email" error={undefined}>
              <input
                id="sign-in-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                }}
              />
            </Field>

            <Field id="sign-in-password" label="Password" error={undefined}>
              <input
                id="sign-in-password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                }}
              />
            </Field>

            {errorMessage !== null && (
              <Notice tone="error" label="Error" role="alert">
                {errorMessage}
              </Notice>
            )}

            <Button type="submit" block disabled={isSubmitting}>
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </Panel>
      </main>
    </div>
  );
}

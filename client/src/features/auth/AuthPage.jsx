import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ListChecks } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  registrationFormSchema,
  loginSchema,
} from '../../../../shared/validation.js';
import { useAuth } from '../../context/AuthContext.jsx';
import FormField from '../../components/forms/FormField.jsx';
import { PendingLabel } from '../../components/ui/Skeleton.jsx';

export default function AuthPage({ mode }) {
  const register = mode === 'register';
  const navigate = useNavigate();
  const { signIn, signUp, sessionExpired, clearSessionExpired } = useAuth();
  const [serverError, setServerError] = useState('');
  const {
    register: field,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(register ? registrationFormSchema : loginSchema),
    shouldUnregister: true,
  });

  async function submit(values) {
    setServerError('');
    clearSessionExpired();
    try {
      if (register) await signUp(values);
      else await signIn(values);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setServerError(
        error.response?.data?.error?.message ||
          'Unable to complete the request. Please try again.',
      );
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="brand" to="/">
          <span className="brand-mark">
            <ListChecks />
          </span>
          TaskFlow
        </Link>
        <h1 id="auth-title">
          {register ? 'Create your account' : 'Welcome back'}
        </h1>
        <p className="muted">
          {register
            ? 'Start organizing your work today.'
            : 'Sign in to manage your tasks.'}
        </p>
        {!register && sessionExpired && (
          <p className="muted" role="status">
            Your session expired. Please sign in again.
          </p>
        )}
        <form
          className="auth-form"
          onChange={() => setServerError('')}
          onSubmit={handleSubmit(submit)}
          noValidate
        >
          {register && (
            <FormField label="Name" error={errors.name?.message}>
              <input
                {...field('name')}
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
              />
            </FormField>
          )}
          <FormField label="Email" error={errors.email?.message}>
            <input
              {...field('email')}
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
            />
          </FormField>
          <FormField label="Password" error={errors.password?.message}>
            <input
              {...field('password')}
              type="password"
              autoComplete={register ? 'new-password' : 'current-password'}
              aria-invalid={Boolean(errors.password)}
            />
          </FormField>
          {register && (
            <FormField
              label="Confirm password"
              error={errors.confirmPassword?.message}
            >
              <input
                {...field('confirmPassword')}
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.confirmPassword)}
              />
            </FormField>
          )}
          {serverError && (
            <p className="server-error" role="alert">
              {serverError}
            </p>
          )}
          <button
            className="button primary submit-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <PendingLabel busy>Please wait…</PendingLabel>
            ) : register ? (
              'Create account'
            ) : (
              'Sign in'
            )}
          </button>
        </form>
        <p className="switch-link">
          {register ? 'Already have an account? ' : 'New to TaskFlow? '}
          <Link to={register ? '/login' : '/register'}>
            {register ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </section>
    </main>
  );
}

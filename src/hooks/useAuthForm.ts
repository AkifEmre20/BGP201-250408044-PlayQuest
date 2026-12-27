import { useState } from 'react';

import { getAuthErrorMessage, registerWithEmail, signInWithEmail } from '@/services/auth';
import { validateAuthForm } from '@/utils/validation';

export type AuthMode = 'login' | 'register';

export type AuthFormState = {
  mode: AuthMode;
  switchMode: (mode: AuthMode) => void;
  displayName: string;
  setDisplayName: (text: string) => void;
  email: string;
  setEmail: (text: string) => void;
  password: string;
  setPassword: (text: string) => void;
  isSubmitting: boolean;
  errorMessage: string | null;
  submit: () => Promise<void>;
};

/** Giriş/kayıt formunun alanlarını, doğrulamasını ve gönderimini yönetir. */
export function useAuthForm(onSuccess: () => void): AuthFormState {
  const [mode, setMode] = useState<AuthMode>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setErrorMessage(null);
  }

  async function submit() {
    const validationError = validateAuthForm(email, password);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'register') {
        await registerWithEmail({ email, password, displayName });
      } else {
        await signInWithEmail(email, password);
      }
      setErrorMessage(null);
      setPassword('');
      onSuccess();
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    mode,
    switchMode,
    displayName,
    setDisplayName,
    email,
    setEmail,
    password,
    setPassword,
    isSubmitting,
    errorMessage,
    submit,
  };
}

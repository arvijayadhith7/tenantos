import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { ForgotPasswordRequestSchema } from '@tenantos/api-contracts';
import { TextField } from '@/components/forms/TextField';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { extractApiErrorMessage } from '@/services/apiClient';
import { tenantosApi } from '@/services/tenantosApi';

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Heading = styled.h2`
  margin: 0;
  font-size: 22px;
`;

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [status, setStatus] = useState<{ tone: 'error' | 'success'; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    const parsed = ForgotPasswordRequestSchema.safeParse({ email });
    if (!parsed.success) {
      setEmailError(parsed.error.flatten().fieldErrors.email?.[0]);
      return;
    }
    setEmailError(undefined);
    setSubmitting(true);
    try {
      await tenantosApi.forgotPassword(parsed.data);
      setStatus({
        tone: 'success',
        message: 'If an account matches that email, a password reset link has been sent.',
      });
    } catch (err) {
      setStatus({ tone: 'error', message: extractApiErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form onSubmit={(e) => void handleSubmit(e)}>
      <Heading>Reset Password</Heading>
      {status ? <Alert $tone={status.tone}>{status.message}</Alert> : null}
      <TextField
        label="Account Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        error={emailError}
      />
      <Button type="submit" disabled={submitting}>
        {submitting ? 'Sending...' : 'Send Reset Link'}
      </Button>
      <Link to="/login" style={{ fontSize: '13px', color: '#2563eb', textAlign: 'center' }}>
        Back to sign in
      </Link>
    </Form>
  );
}

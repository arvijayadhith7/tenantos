import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { LoginRequestSchema } from '@tenantos/api-contracts';
import { TextField } from '@/components/forms/TextField';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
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

const Subtext = styled.p`
  margin: 0 0 4px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.mutedText};
`;

const LinksRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.accent};
`;

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { setSession } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setApiError(null);
    const parsed = LoginRequestSchema.safeParse({ email, password });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFieldErrors({ email: flat.email?.[0], password: flat.password?.[0] });
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      const { data } = await tenantosApi.login(parsed.data);
      if (data.data) {
        setSession(data.data.user, data.data.accessToken);
        navigate('/workspaces');
      }
    } catch (err) {
      setApiError(extractApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form onSubmit={(e) => void handleSubmit(e)}>
      <div>
        <Heading>Sign in to TenantOS</Heading>
        <Subtext>Global identity authentication (Member 1 Auth API)</Subtext>
      </div>
      {apiError ? <Alert $tone="error">{apiError}</Alert> : null}
      <TextField
        label="Work Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        error={fieldErrors.email}
      />
      <TextField
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="••••••••"
        error={fieldErrors.password}
      />
      <Button type="submit" disabled={submitting}>
        {submitting ? 'Signing in...' : 'Sign In'}
      </Button>
      <LinksRow>
        <Link to="/forgot-password">Forgot password?</Link>
        <Link to="/register">Create account</Link>
      </LinksRow>
    </Form>
  );
}

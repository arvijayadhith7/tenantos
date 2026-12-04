import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { RegisterRequestSchema } from '@tenantos/api-contracts';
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

const FooterLink = styled.div`
  font-size: 13px;
  text-align: center;
  color: ${({ theme }) => theme.colors.accent};
`;

export function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ fullName?: string; email?: string; password?: string }>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { setSession } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setApiError(null);
    const parsed = RegisterRequestSchema.safeParse({ fullName, email, password });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setErrors({
        fullName: flat.fullName?.[0],
        email: flat.email?.[0],
        password: flat.password?.[0],
      });
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const { data } = await tenantosApi.register(parsed.data);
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
      <Heading>Create TenantOS Account</Heading>
      {apiError ? <Alert $tone="error">{apiError}</Alert> : null}
      <TextField
        label="Full Name"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        placeholder="Vijay Adhith"
        error={errors.fullName}
      />
      <TextField
        label="Work Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        error={errors.email}
      />
      <TextField
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Minimum 8 characters"
        error={errors.password}
      />
      <Button type="submit" disabled={submitting}>
        {submitting ? 'Creating account...' : 'Register'}
      </Button>
      <FooterLink>
        <Link to="/login">Already have an account? Sign in</Link>
      </FooterLink>
    </Form>
  );
}

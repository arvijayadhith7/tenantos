import { useState, type FormEvent } from 'react';
import styled from 'styled-components';
import { TextField } from '@/components/forms/TextField';
import { Button } from '@/components/ui/Button';

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Heading = styled.h2`
  margin: 0 0 4px;
  font-size: 22px;
`;

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
  };

  return (
    <Form onSubmit={handleSubmit}>
      <Heading>Sign in to TenantOS</Heading>
      <TextField
        label="Work Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        required
      />
      <TextField
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="••••••••"
        required
      />
      <Button type="submit">Sign In</Button>
    </Form>
  );
}

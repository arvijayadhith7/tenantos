import { useState, type FormEvent } from 'react';
import styled from 'styled-components';
import { UpdateProfileRequestSchema } from '@tenantos/api-contracts';
import { PageHeader } from '@/components/common/PageHeader';
import { TextField } from '@/components/forms/TextField';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/contexts/AuthContext';
import { extractApiErrorMessage } from '@/services/apiClient';
import { tenantosApi } from '@/services/tenantosApi';

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 480px;
`;

export function ProfileSettingsPage() {
  const { user, setSession } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [status, setStatus] = useState<{ tone: 'error' | 'success'; message: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    const parsed = UpdateProfileRequestSchema.safeParse({ fullName });
    if (!parsed.success) {
      setStatus({ tone: 'error', message: 'Full name must be at least 2 characters.' });
      return;
    }
    setSaving(true);
    try {
      const { data } = await tenantosApi.updateProfile(parsed.data);
      const token = localStorage.getItem('tenantos_access_token') ?? '';
      if (data.data && token) setSession(data.data, token);
      setStatus({ tone: 'success', message: 'Profile updated successfully.' });
    } catch (err) {
      setStatus({ tone: 'error', message: extractApiErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Profile & Account Settings"
        subtitle="Manage your global TenantOS identity"
      />
      <Card>
        <Form onSubmit={(e) => void handleSubmit(e)}>
          {status ? <Alert $tone={status.tone}>{status.message}</Alert> : null}
          <TextField label="Email" value={user?.email ?? ''} disabled />
          <TextField
            label="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <div>
            <Button type="submit" disabled={saving}>
              {saving ? 'Updating...' : 'Update Profile'}
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}

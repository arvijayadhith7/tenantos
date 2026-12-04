import { useState, type FormEvent } from 'react';
import styled from 'styled-components';
import { UpdateBrandingRequestSchema } from '@tenantos/api-contracts';
import { PageHeader } from '@/components/common/PageHeader';
import { TextField } from '@/components/forms/TextField';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useBranding } from '@/contexts/BrandingContext';
import { extractApiErrorMessage } from '@/services/apiClient';
import { tenantosApi } from '@/services/tenantosApi';

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 520px;
`;

export function BrandingPage() {
  const { branding, setBranding } = useBranding();
  const [displayName, setDisplayName] = useState(branding.displayName);
  const [logoUrl, setLogoUrl] = useState(branding.logoUrl ?? '');
  const [primaryColor, setPrimaryColor] = useState(branding.primaryColor);
  const [accentColor, setAccentColor] = useState(branding.accentColor);
  const [status, setStatus] = useState<{ tone: 'error' | 'success'; message: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    const parsed = UpdateBrandingRequestSchema.safeParse({
      displayName,
      logoUrl,
      primaryColor,
      accentColor,
    });
    if (!parsed.success) {
      setStatus({ tone: 'error', message: 'Please check the branding fields and hex colors.' });
      return;
    }
    setSaving(true);
    try {
      const { data } = await tenantosApi.updateBranding(parsed.data);
      if (data.data) setBranding(data.data);
      setStatus({ tone: 'success', message: 'Branding settings saved.' });
    } catch (err) {
      setStatus({ tone: 'error', message: extractApiErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Tenant Branding Settings"
        subtitle="Customize workspace name, logo, and theme colors"
      />
      <Card>
        <Form onSubmit={(e) => void handleSubmit(e)}>
          {status ? <Alert $tone={status.tone}>{status.message}</Alert> : null}
          <TextField
            label="Workspace Display Name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
          <TextField
            label="Logo URL (optional)"
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            placeholder="https://cdn.example.com/logo.png"
          />
          <TextField
            label="Primary Color (Hex)"
            value={primaryColor}
            onChange={(e) => setPrimaryColor(e.target.value)}
          />
          <TextField
            label="Accent Color (Hex)"
            value={accentColor}
            onChange={(e) => setAccentColor(e.target.value)}
          />
          <div>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Branding'}
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}

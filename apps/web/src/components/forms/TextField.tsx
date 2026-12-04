import type { InputHTMLAttributes } from 'react';
import styled from 'styled-components';

const FieldGroup = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
`;

const Input = styled.input<{ $hasError?: boolean }>`
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid
    ${({ $hasError, theme }) => ($hasError ? theme.colors.danger : theme.colors.border)};
  font-size: 14px;
  width: 100%;
`;

const ErrorText = styled.span`
  font-size: 12px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.danger};
`;

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function TextField({ label, error, ...props }: TextFieldProps) {
  return (
    <FieldGroup>
      <span>{label}</span>
      <Input $hasError={Boolean(error)} {...props} />
      {error ? <ErrorText>{error}</ErrorText> : null}
    </FieldGroup>
  );
}

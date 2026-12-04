import type { InputHTMLAttributes } from 'react';
import styled from 'styled-components';

const FieldGroup = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
`;

const Input = styled.input`
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 14px;
`;

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function TextField({ label, ...props }: TextFieldProps) {
  return (
    <FieldGroup>
      <span>{label}</span>
      <Input {...props} />
    </FieldGroup>
  );
}

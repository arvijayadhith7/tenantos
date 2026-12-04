import styled from 'styled-components';

export const Button = styled.button<{ $variant?: 'primary' | 'secondary' }>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid
    ${({ $variant = 'primary', theme }) =>
      $variant === 'primary' ? theme.colors.accent : theme.colors.border};
  background-color: ${({ $variant = 'primary', theme }) =>
    $variant === 'primary' ? theme.colors.accent : theme.colors.surface};
  color: ${({ $variant = 'primary', theme }) =>
    $variant === 'primary' ? '#ffffff' : theme.colors.text};

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

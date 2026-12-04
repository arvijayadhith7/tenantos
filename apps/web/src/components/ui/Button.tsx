import styled from 'styled-components';

export const Button = styled.button<{ $variant?: 'primary' | 'secondary' | 'danger' }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
  border: 1px solid
    ${({ $variant = 'primary', theme }) =>
      $variant === 'secondary' ? theme.colors.border : 'transparent'};
  background-color: ${({ $variant = 'primary', theme }) =>
    $variant === 'primary'
      ? theme.colors.accent
      : $variant === 'danger'
        ? theme.colors.danger
        : theme.colors.surface};
  color: ${({ $variant = 'primary', theme }) =>
    $variant === 'secondary' ? theme.colors.text : '#ffffff'};

  &:hover:not(:disabled) {
    background-color: ${({ $variant = 'primary', theme }) =>
      $variant === 'primary'
        ? theme.colors.accentHover
        : $variant === 'secondary'
          ? theme.colors.surfaceAlt
          : theme.colors.danger};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

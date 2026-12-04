import styled from 'styled-components';

export const Alert = styled.div<{ $tone?: 'error' | 'success' | 'info' }>`
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 13px;
  line-height: 1.4;
  border: 1px solid
    ${({ $tone = 'info', theme }) =>
      $tone === 'error'
        ? '#fecaca'
        : $tone === 'success'
          ? '#bbf7d0'
          : theme.colors.border};
  background-color: ${({ $tone = 'info', theme }) =>
    $tone === 'error'
      ? theme.colors.dangerBg
      : $tone === 'success'
        ? theme.colors.successBg
        : theme.colors.surfaceAlt};
  color: ${({ $tone = 'info', theme }) =>
    $tone === 'error'
      ? theme.colors.danger
      : $tone === 'success'
        ? theme.colors.success
        : theme.colors.text};
`;

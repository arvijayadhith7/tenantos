import styled from 'styled-components';

export const Badge = styled.span<{ $tone?: 'neutral' | 'success' | 'warning' }>`
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  background-color: ${({ $tone = 'neutral', theme }) =>
    $tone === 'success'
      ? theme.colors.successBg
      : $tone === 'warning'
        ? theme.colors.warningBg
        : theme.colors.surfaceAlt};
  color: ${({ $tone = 'neutral', theme }) =>
    $tone === 'success'
      ? theme.colors.success
      : $tone === 'warning'
        ? theme.colors.warning
        : theme.colors.mutedText};
`;

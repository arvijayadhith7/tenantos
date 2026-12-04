import { Outlet } from 'react-router-dom';
import styled from 'styled-components';

const Shell = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
`;

const Card = styled.div`
  width: 100%;
  max-width: 440px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 32px;
`;

export function AuthLayout() {
  return (
    <Shell>
      <Card>
        <Outlet />
      </Card>
    </Shell>
  );
}

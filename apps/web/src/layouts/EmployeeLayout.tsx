import { Outlet } from 'react-router-dom';
import styled from 'styled-components';

const Wrapper = styled.div`
  min-height: 100vh;
  padding: 24px 32px;
`;

export function EmployeeLayout() {
  return (
    <Wrapper>
      <Outlet />
    </Wrapper>
  );
}

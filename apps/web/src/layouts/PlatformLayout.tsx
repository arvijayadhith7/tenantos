import { Outlet } from 'react-router-dom';
import styled from 'styled-components';

const Wrapper = styled.div`
  min-height: 100vh;
  padding: 28px 32px;
  max-width: 1200px;
  margin: 0 auto;
`;

export function PlatformLayout() {
  return (
    <Wrapper>
      <Outlet />
    </Wrapper>
  );
}

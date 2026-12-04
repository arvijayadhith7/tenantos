import styled from 'styled-components';
import { Card } from '@/components/ui/Card';

const Box = styled(Card)`
  text-align: center;
  padding: 36px 24px;
`;

const Title = styled.h3`
  margin: 0 0 8px;
  font-size: 16px;
`;

const Description = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.mutedText};
  font-size: 14px;
`;

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <Box>
      <Title>{title}</Title>
      <Description>{description}</Description>
    </Box>
  );
}

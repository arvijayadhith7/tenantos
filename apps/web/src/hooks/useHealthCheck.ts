import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

export interface HealthPayload {
  status: 'ok' | 'degraded';
  service?: string;
  timestamp?: string;
}

export function useHealthCheck() {
  return useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const { data } = await axios.get<HealthPayload>('/health');
      return data;
    },
    retry: false,
  });
}

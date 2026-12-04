import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import type { HealthCheckResponse } from '@tenantos/shared-types';

export function useHealthCheck() {
  return useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const { data } = await axios.get<HealthCheckResponse>('/health');
      return data;
    },
    retry: false,
  });
}

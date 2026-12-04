import { AxiosError } from 'axios';
import { describe, expect, it } from 'vitest';
import { extractApiErrorMessage } from './apiClient';

describe('extractApiErrorMessage', () => {
  it('extracts structured API error messages and handles generic errors', () => {
    const axiosErr = new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
      status: 403,
      statusText: 'Forbidden',
      headers: {},
      config: {} as never,
      data: { error: { code: 'FORBIDDEN', message: 'Missing required permission' } },
    });

    expect(extractApiErrorMessage(axiosErr)).toBe('Missing required permission');
    expect(extractApiErrorMessage(new Error('Boom'))).toBe('Boom');
  });
});

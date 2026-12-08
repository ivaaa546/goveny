import { fetcher } from './api';

export const login = (email: string, password: string) =>
  fetcher<{ token: string }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });

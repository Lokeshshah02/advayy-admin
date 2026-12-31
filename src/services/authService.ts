import { apiRequest } from '../api/client';
import type { AuthSession } from '../types';

export const AuthService = {
  login: async (email: string, password: string): Promise<AuthSession> => {
    const session = await apiRequest<AuthSession>('/api/auth/login', {
      method: 'POST',
      body: { email: email.trim(), password },
    });
    if (session.role !== 'ADMIN') {
      throw new Error(
        'Access denied: Advayy Command requires an ADMIN account.',
      );
    }
    return session;
  },
};

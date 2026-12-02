import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('Socket.IO Token Synchronization (Phase 7A)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('AuthContext token lifecycle', () => {
    it('updates Socket.IO token on login', async () => {
      vi.resetModules();
      const updateSocketToken = vi.fn();
      const login = vi.fn().mockResolvedValue({
        user: { id: 'u1', role: 'STUDENT' },
        accessToken: 'login-token-123',
      });
      const refresh = vi.fn().mockRejectedValue(new Error('no session'));

      vi.doMock('../services/socket.js', () => ({ updateSocketToken }));
      vi.doMock('../api/auth.js', () => ({
        authApi: { login, register: vi.fn(), refresh, logout: vi.fn(), getMe: vi.fn() },
      }));

      const { AuthProvider: FreshAuthProvider } = await import('../context/AuthContext.jsx');
      const { useAuth: useFreshAuth } = await import('../hooks/useAuth.js');

      const wrapper = ({ children }) => <FreshAuthProvider>{children}</FreshAuthProvider>;
      const { result } = renderHook(() => useFreshAuth(), { wrapper });

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        await result.current.login({ studentId: '12410001', password: 'Password1' });
      });

      expect(updateSocketToken).toHaveBeenCalledWith('login-token-123');
    });

    it('updates Socket.IO token on registration', async () => {
      vi.resetModules();
      const updateSocketToken = vi.fn();
      const register = vi.fn().mockResolvedValue({
        user: { id: 'u2', role: 'STUDENT' },
        accessToken: 'register-token-456',
      });
      const refresh = vi.fn().mockRejectedValue(new Error('no session'));

      vi.doMock('../services/socket.js', () => ({ updateSocketToken }));
      vi.doMock('../api/auth.js', () => ({
        authApi: { login: vi.fn(), register, refresh, logout: vi.fn(), getMe: vi.fn() },
      }));

      const { AuthProvider: FreshAuthProvider } = await import('../context/AuthContext.jsx');
      const { useAuth: useFreshAuth } = await import('../hooks/useAuth.js');

      const wrapper = ({ children }) => <FreshAuthProvider>{children}</FreshAuthProvider>;
      const { result } = renderHook(() => useFreshAuth(), { wrapper });

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        await result.current.register({
          name: 'Test',
          studentId: '12410002',
          password: 'Password1',
        });
      });

      expect(updateSocketToken).toHaveBeenCalledWith('register-token-456');
    });

    it('synchronizes refreshed token during session restoration', async () => {
      vi.resetModules();
      const updateSocketToken = vi.fn();
      const refresh = vi.fn().mockResolvedValue({
        user: { id: 'u3', role: 'STUDENT' },
        accessToken: 'restored-token-789',
      });

      vi.doMock('../services/socket.js', () => ({ updateSocketToken }));
      vi.doMock('../api/auth.js', () => ({
        authApi: { login: vi.fn(), register: vi.fn(), refresh, logout: vi.fn(), getMe: vi.fn() },
      }));

      const { AuthProvider: FreshAuthProvider } = await import('../context/AuthContext.jsx');
      const { useAuth: useFreshAuth } = await import('../hooks/useAuth.js');

      const wrapper = ({ children }) => <FreshAuthProvider>{children}</FreshAuthProvider>;
      const { result } = renderHook(() => useFreshAuth(), { wrapper });

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(updateSocketToken).toHaveBeenCalledWith('restored-token-789');
      expect(result.current.isAuthenticated).toBe(true);
    });

    it('clears Socket.IO token on logout even when logout API fails', async () => {
      vi.resetModules();
      const updateSocketToken = vi.fn();
      const logout = vi.fn().mockRejectedValue(new Error('Network down'));
      const refresh = vi.fn().mockResolvedValue({
        user: { id: 'u4', role: 'STUDENT' },
        accessToken: 'initial-token',
      });

      vi.doMock('../services/socket.js', () => ({ updateSocketToken }));
      vi.doMock('../api/auth.js', () => ({
        authApi: { login: vi.fn(), register: vi.fn(), refresh, logout, getMe: vi.fn() },
      }));

      const { AuthProvider: FreshAuthProvider } = await import('../context/AuthContext.jsx');
      const { useAuth: useFreshAuth } = await import('../hooks/useAuth.js');

      const wrapper = ({ children }) => <FreshAuthProvider>{children}</FreshAuthProvider>;
      const { result } = renderHook(() => useFreshAuth(), { wrapper });

      await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
      updateSocketToken.mockClear();

      let caughtError;
      await act(async () => {
        try {
          await result.current.logout();
        } catch (err) {
          caughtError = err;
        }
      });

      expect(caughtError?.message).toBe('Network down');
      expect(updateSocketToken).toHaveBeenCalledWith(null);
      await waitFor(() => expect(result.current.isAuthenticated).toBe(false));
    });
  });

  describe('Axios silent refresh interceptor', () => {
    it('updates Socket.IO token on successful silent 401 refresh', async () => {
      vi.resetModules();
      const updateSocketToken = vi.fn();
      vi.doMock('../services/socket.js', () => ({ updateSocketToken }));

      const { default: api } = await import('../api/axios.js');

      localStorage.setItem('accessToken', 'expired-token');
      let protectedCalls = 0;

      api.defaults.adapter = async (config) => {
        if (config.url === '/auth/refresh') {
          return {
            data: { success: true, data: { accessToken: 'refreshed-axios-token' } },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          };
        }
        protectedCalls += 1;
        if (protectedCalls === 1) {
          const err = new Error('Unauthorized');
          err.config = config;
          err.response = { status: 401, data: {} };
          throw err;
        }
        return {
          data: { success: true, data: { ok: true } },
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        };
      };

      const res = await api.get('/bookings');

      expect(res.status).toBe(200);
      expect(localStorage.getItem('accessToken')).toBe('refreshed-axios-token');
      expect(updateSocketToken).toHaveBeenCalledWith('refreshed-axios-token');
    });

    it('clears Socket.IO token when silent 401 refresh fails', async () => {
      vi.resetModules();
      const updateSocketToken = vi.fn();
      vi.doMock('../services/socket.js', () => ({ updateSocketToken }));

      const { default: api } = await import('../api/axios.js');

      localStorage.setItem('accessToken', 'expired-token');

      api.defaults.adapter = async (config) => {
        if (config.url === '/auth/refresh') {
          const err = new Error('Refresh expired');
          err.config = config;
          err.response = { status: 401, data: {} };
          throw err;
        }
        const err = new Error('Unauthorized');
        err.config = config;
        err.response = { status: 401, data: {} };
        throw err;
      };

      await expect(api.get('/bookings')).rejects.toThrow('Refresh expired');

      expect(localStorage.getItem('accessToken')).toBeNull();
      expect(updateSocketToken).toHaveBeenCalledWith(null);
    });
  });

  describe('socket.js updateSocketToken', () => {
    it('disconnects and clears socket authentication state when passed null', async () => {
      vi.resetModules();
      vi.doUnmock('../services/socket.js');
      vi.doUnmock('../api/auth.js');
      const fakeSockets = [];
      const ioMock = vi.fn(() => {
        const s = {
          auth: { token: 'old-token' },
          connected: true,
          connect: vi.fn(),
          disconnect: vi.fn(),
        };
        fakeSockets.push(s);
        return s;
      });

      vi.doMock('socket.io-client', () => ({ io: ioMock }));

      const { getSocket, updateSocketToken } = await import('../services/socket.js');

      localStorage.setItem('accessToken', 'old-token');
      const firstSocket = getSocket();
      expect(firstSocket).toBeDefined();

      updateSocketToken('updated-token');
      expect(firstSocket.auth).toEqual({ token: 'updated-token' });

      updateSocketToken(null);
      expect(firstSocket.disconnect).toHaveBeenCalledTimes(1);

      // Next getSocket() initializes a fresh socket without the old token
      localStorage.removeItem('accessToken');
      const nextSocket = getSocket();
      expect(nextSocket).not.toBe(firstSocket);
      expect(ioMock).toHaveBeenCalledTimes(2);
      expect(ioMock.mock.calls[1][1].auth).toEqual({ token: '' });
    });
  });
});

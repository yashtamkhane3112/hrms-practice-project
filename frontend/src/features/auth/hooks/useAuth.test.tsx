import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import React from 'react';

const getCalls: string[] = [];

vi.mock('@services/api', () => {
  return {
    api: {
      get: vi.fn(async (url: string) => {
        getCalls.push(url);
        throw new Error('GET ' + url + ' should not be called on public routes');
      }),
      post: vi.fn(async () => ({})),
    },
    setAccessToken: vi.fn(),
    getAccessToken: vi.fn(() => null),
  };
});

function setPath(path: string) {
  window.history.replaceState({}, '', path);
}

async function importAuth() {
  return await import('./useAuth');
}

describe('AuthProvider bootstrap route gating', () => {
  it('does not call /auth/me when on the public /login route', async () => {
    setPath('/login');
    const { AuthProvider } = await importAuth();
    render(<AuthProvider><div>child</div></AuthProvider>);
    await new Promise((r) => setTimeout(r, 50));
    expect(getCalls).toEqual([]);
  });

  it('does not call /auth/me on any public path', async () => {
    setPath('/login');
    const { AuthProvider } = await importAuth();
    render(<AuthProvider><div>child</div></AuthProvider>);
    await new Promise((r) => setTimeout(r, 50));
    expect(getCalls).toEqual([]);
  });

  it('calls /auth/me on a protected route', async () => {
    setPath('/app/dashboard');
    const { AuthProvider } = await importAuth();
    render(<AuthProvider><div>child</div></AuthProvider>);
    await new Promise((r) => setTimeout(r, 50));
    expect(getCalls).toEqual(['/auth/me']);
  });
});

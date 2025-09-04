import { devMode } from '../env';
import { createTRPCProxyClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from '../../../backend/server';

export const client = createTRPCProxyClient<AppRouter>({
  links: [
    httpBatchLink({
      url: `/api`,
      fetch(url, options) {
        return fetch(url, {
          ...options,
          credentials: devMode ? 'include' : 'same-origin'
        });
      }
    })
  ]
});

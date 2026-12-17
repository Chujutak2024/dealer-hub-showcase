import { useLayoutEffect, useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { createWorkspaceQueryClient, bindWorkspaceCache } from './queryClient.js';
// Remounted with the session. Query data is memory-only and never survives identity changes.
export function WorkspaceQueryProvider({ identity, children }) {
  const [client] = useState(createWorkspaceQueryClient);
  useLayoutEffect(() => bindWorkspaceCache(client, identity), [client, identity]);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

import { createContext, useContext } from 'react';

export const AdminSessionContext = createContext(null);

export function useAdminSession() {
  const session = useContext(AdminSessionContext);
  if (!session) throw new Error('AdminSessionProvider es necesario para leer la sesión.');
  return session;
}
